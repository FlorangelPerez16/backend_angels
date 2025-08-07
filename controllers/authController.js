
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../firebase.js';

const registrarUsuario = async (req, res) => {
  const { nombre, correo, contraseña, rol } = req.body;

  try {
    const usuariosRef = db.collection('usuarios');
    const existente = await usuariosRef.where('correo', '==', correo).get();
    if (!existente.empty) {
      return res.status(400).json({ error: 'Correo ya registrado' });
    }

    const hashedPassword = bcrypt.hashSync(contraseña, 10);
    const nuevoUsuario = {
      nombre,
      correo,
      contraseña: hashedPassword,
      rol: rol || 'cliente'
    };

    const docRef = await usuariosRef.add(nuevoUsuario);
    res.status(201).json({ mensaje: 'Usuario registrado correctamente', id: docRef.id });
  } catch (err) {
    console.error('Error al registrar:', err);
    res.status(500).json({ error: 'Error al registrar usuario', detalle: err.message });
  }
};

const loginUsuario = async (req, res) => {
  const { correo, contraseña } = req.body;

  try {
    const usuariosRef = db.collection('usuarios');
    const snapshot = await usuariosRef.where('correo', '==', correo).get();

    if (snapshot.empty) {
      return res.status(401).json({ error: 'Correo incorrecto' });
    }

    const doc = snapshot.docs[0];
    const usuario = doc.data();
    const contraseñaCorrecta = bcrypt.compareSync(contraseña, usuario.contraseña);

    if (!contraseñaCorrecta) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    const token = jwt.sign(
      { id: doc.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      token,
      usuario: { id: doc.id, nombre: usuario.nombre, rol: usuario.rol }
    });
  } catch (err) {
    console.error('Error al iniciar sesión:', err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export { registrarUsuario, loginUsuario };
