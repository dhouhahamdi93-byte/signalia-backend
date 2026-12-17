const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est obligatoire'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select: false => le mot de passe n'est jamais renvoyé dans les requêtes par défaut
    motDePasse: {
      type: String,
      required: [true, 'Le mot de passe est obligatoire'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['admin', 'moderateur'],
        message: 'Rôle invalide (admin ou moderateur)',
      },
      required: [true, 'Le rôle est obligatoire'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
