const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 1. Configuração do SQLite com Sequelize
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './sefazce_database.sqlite',
    logging: false
});

// 2. Modelo de Dados
const AppState = sequelize.define('AppState', {
    userId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    dados: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: {}
    }
});

// 3. Rotas
app.get('/api/estado', async (req, res) => {
    try {
        const [estado] = await AppState.findOrCreate({
            where: { userId: 'admin' },
            defaults: { dados: {} }
        });
        res.json(estado.dados);
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao buscar dados' });
    }
});

app.post('/api/estado', async (req, res) => {
    try {
        const payload = req.body;
        await AppState.update(
            { dados: payload },
            { where: { userId: 'admin' } }
        );
        res.status(200).json({ mensagem: 'Sincronizado com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: 'Erro ao salvar dados' });
    }
});

// 4. Inicialização
sequelize.sync().then(() => {
    console.log('Banco de dados sincronizado.');
    app.listen(3000, () => {
        console.log('Servidor rodando em http://localhost:3000');
    });
});