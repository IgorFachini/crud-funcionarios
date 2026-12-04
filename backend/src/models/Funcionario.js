const mongoose = require('mongoose');
const moment = require('moment');

const PERIODICIDADES = ['Mensal', 'Bimestral', 'Trimestral', 'Semestral', 'Anual'];

const funcionarioSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true },
    dataAdmissao: { type: Date, required: true },
    dataDemissao: { type: Date, default: null },
    horaInicio: { type: String, required: true, trim: true },
    horaFim: { type: String, required: true, trim: true },
    periodicidadeFechamento: {
      type: String,
      required: true,
      enum: PERIODICIDADES,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        ret.dataAdmissao = moment.utc(ret.dataAdmissao).format('YYYY-MM-DD');
        ret.dataDemissao = ret.dataDemissao
          ? moment.utc(ret.dataDemissao).format('YYYY-MM-DD')
          : null;
        return ret;
      },
    },
  }
);

funcionarioSchema.index({ dataAdmissao: 1 });

module.exports = {
  Funcionario: mongoose.model('Funcionario', funcionarioSchema),
  PERIODICIDADES,
};
