
import { db } from '../firebase.js';

export const crearServicio = async (req, res) => {
  const { usuario_id, nombre_servicio, descripcion, progreso, fecha_inicio, fecha_entrega } = req.body;

  try {
    await db.collection('servicios').add({
      usuario_id,
      nombre_servicio,
      descripcion,
      progreso,
      fecha_inicio,
      fecha_entrega
    });

    res.status(201).json({ mensaje: 'Servicio guardado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const obtenerServiciosPorUsuario = async (req, res) => {
  const usuario_id = req.params.usuario_id;

  try {
    const snapshot = await db.collection('servicios').where('usuario_id', '==', usuario_id).get();
    const servicios = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    res.json(servicios);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
