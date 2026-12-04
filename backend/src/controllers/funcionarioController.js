const mongoose = require('mongoose');
const moment = require('moment');
const { Funcionario, PERIODICIDADES } = require('../models/Funcionario');

function validarDados(body = {}) {
  const errors = {};

  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  if (!nome) {
    errors.nome = 'Informe o nome do funcionário.';
  } else if (/\d/.test(nome)) {
    errors.nome = 'O nome não pode conter números.';
  }

  const admissao = moment.utc(body.dataAdmissao, 'YYYY-MM-DD', true);
  if (!body.dataAdmissao) {
    errors.dataAdmissao = 'Informe a data de admissão.';
  } else if (!admissao.isValid()) {
    errors.dataAdmissao = 'Data de admissão inválida.';
  }

  let demissao = null;
  const demissaoStr = body.dataDemissao ? String(body.dataDemissao).trim() : '';
  if (demissaoStr) {
    demissao = moment.utc(demissaoStr, 'YYYY-MM-DD', true);
    if (!demissao.isValid()) {
      errors.dataDemissao = 'Data de demissão inválida.';
    } else if (admissao.isValid() && demissao.isBefore(admissao, 'day')) {
      errors.dataDemissao = 'A data de demissão não pode ser anterior à data de admissão.';
    }
  }

  const horaInicio = typeof body.horaInicio === 'string' ? body.horaInicio.trim() : '';
  const inicio = moment(horaInicio, 'HH:mm', true);
  if (!horaInicio) {
    errors.horaInicio = 'Informe a hora de início do expediente.';
  } else if (!inicio.isValid()) {
    errors.horaInicio = 'Hora de início deve estar no formato HH:mm.';
  }

  const horaFim = typeof body.horaFim === 'string' ? body.horaFim.trim() : '';
  const fim = moment(horaFim, 'HH:mm', true);
  if (!horaFim) {
    errors.horaFim = 'Informe a hora de fim do expediente.';
  } else if (!fim.isValid()) {
    errors.horaFim = 'Hora de fim deve estar no formato HH:mm.';
  } else if (inicio.isValid() && fim.isBefore(inicio)) {
    errors.horaFim = 'A hora de fim não pode ser anterior à hora de início.';
  }

  const periodicidade = typeof body.periodicidadeFechamento === 'string'
    ? body.periodicidadeFechamento.trim()
    : '';
  if (!periodicidade) {
    errors.periodicidadeFechamento = 'Selecione a periodicidade do fechamento.';
  } else if (!PERIODICIDADES.includes(periodicidade)) {
    errors.periodicidadeFechamento = 'Periodicidade inválida.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      nome,
      dataAdmissao: admissao.toDate(),
      dataDemissao: demissao ? demissao.toDate() : null,
      horaInicio,
      horaFim,
      periodicidadeFechamento: periodicidade,
    },
  };
}

async function listar(req, res) {
  try {
    const funcionarios = await Funcionario.find().sort({ dataAdmissao: 1, createdAt: 1 });
    return res.json(funcionarios);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro ao listar funcionários.' });
  }
}

async function buscarPorId(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID inválido.' });
    }

    const funcionario = await Funcionario.findById(req.params.id);
    if (!funcionario) {
      return res.status(404).json({ message: 'Funcionário não encontrado.' });
    }

    return res.json(funcionario);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro ao consultar funcionário.' });
  }
}

async function criar(req, res) {
  try {
    const { data, errors } = validarDados(req.body);
    if (errors) {
      return res.status(400).json({ message: 'Corrija os campos inválidos.', errors });
    }

    const funcionario = await Funcionario.create(data);
    return res.status(201).json(funcionario);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro ao cadastrar funcionário.' });
  }
}

async function atualizar(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID inválido.' });
    }

    const { data, errors } = validarDados(req.body);
    if (errors) {
      return res.status(400).json({ message: 'Corrija os campos inválidos.', errors });
    }

    const funcionario = await Funcionario.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!funcionario) {
      return res.status(404).json({ message: 'Funcionário não encontrado.' });
    }

    return res.json(funcionario);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro ao atualizar funcionário.' });
  }
}

async function excluir(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID inválido.' });
    }

    const funcionario = await Funcionario.findByIdAndDelete(req.params.id);
    if (!funcionario) {
      return res.status(404).json({ message: 'Funcionário não encontrado.' });
    }

    return res.json({ message: 'Funcionário excluído.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro ao excluir funcionário.' });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
