import * as mqtt from 'mqtt';
import { Pool } from 'pg';

// Conexión a la Base de Datos
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'airtrack_db',
  password: 'admin',
  port: 5432,
});

// Conexión al Broker MQTT local
const mqttClient = mqtt.connect('mqtt://localhost:1883');

mqttClient.on('connect', () => {
  console.log('✅ Conectado al MQTT Broker de AirTrack');
  // Nos suscribimos al topic donde llegarán los datos
  mqttClient.subscribe('airtrack/sensores/uplink', (err) => {
    if (!err) {
      console.log('📡 Escuchando datos de sensores...');
    }
  });
});

// Recepción e Inserción de Datos
mqttClient.on('message', async (topic, message) => {
  try {

    const payload = JSON.parse(message.toString());

    console.log(`📥 Dato recibido: ${payload.pm25} ug/m3 de ${payload.device_id}`);

    const query = 'INSERT INTO sensor_data(time, device_id, pm25, voc) VALUES(NOW(), $1, $2, $3)';
    await pool.query(query, [payload.device_id, payload.pm25, payload.voc]);

  } catch (error) {
    console.error('❌ Error procesando el mensaje:', error);
  }
});