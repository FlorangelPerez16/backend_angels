
import { db } from '../firebase.js';

export const assignService = async (req, res) => {
  const { user_id, service_id, status, start_date, end_date } = req.body;

  try {
    await db.collection('client_services').add({
      user_id,
      service_id,
      status: status || 'pendiente',
      start_date,
      end_date
    });

    res.json({ message: 'Servicio asignado al cliente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getClientServices = async (req, res) => {
  const userId = req.params.userId;

  try {
    const snapshot = await db.collection('client_services').where('user_id', '==', userId).get();
    const results = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();
      let serviceName = 'Desconocido';

      if (data.service_id) {
        const serviceDoc = await db.collection('services').doc(data.service_id).get();
        if (serviceDoc.exists) {
          serviceName = serviceDoc.data().name;
        }
      }

      results.push({
        id: doc.id,
        name: serviceName,
        status: data.status,
        start_date: data.start_date,
        end_date: data.end_date
      });
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateStatus = async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  try {
    await db.collection('client_services').doc(id).update({ status });
    res.json({ message: 'Estado actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
