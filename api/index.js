const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const publicDir = path.join(__dirname, '../public');

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

const Jawa = {
    translate: async (text, { from = 'indo', to = 'krama-alus' } = {}) => {
        try {
            if (typeof text !== 'string' || !text.trim()) throw new Error('Text is required.');

            const languageMap = {
                'indo': 'id',
                'jawa': 'jw',
                'krama-lugu': 'kl',
                'krama-alus': 'ka',
                'ngoko': 'ng'
            };

            const fromCode = languageMap[from];
            const toCode = languageMap[to];

            if (!fromCode) throw new Error(`Invalid 'from' language: ${from}.`);
            if (!toCode) throw new Error(`Invalid 'to' language: ${to}.`);

            if (fromCode === 'id' && toCode === 'id') throw new Error('Cannot translate from indo to indo.');
            if (fromCode === 'jw' && toCode !== 'id') throw new Error('When translating from jawa, target must be indo.');

            const { data } = await axios.post('https://api.translatejawa.id/translate', {
                text: text.trim(),
                from: fromCode,
                to: toCode
            }, {
                headers: {
                    'content-type': 'application/json',
                    referer: 'https://translatejawa.id/',
                    'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
                }
            });

            return data.result;
        } catch (error) {
            throw new Error(error.message);
        }
    },

    aksara: async (text, { direction = 'toJavanese', withSpace = true, withMurda = true } = {}) => {
        try {
            if (typeof text !== 'string' || !text.trim()) throw new Error('Text is required.');

            const validDirections = ['toJavanese', 'toLatin'];
            if (!validDirections.includes(direction)) throw new Error(`Invalid direction.`);

            const { data } = await axios.post('https://aksarajawa.id/api/translate', {
                text: text.trim(),
                direction: direction,
                options: {
                    withSpace: withSpace,
                    withMurda: withMurda,
                    typeMode: true
                }
            }, {
                headers: {
                    'content-type': 'application/json',
                    referer: 'https://aksarajawa.id/',
                    'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
                }
            });

            return data.result;
        } catch (error) {
            throw new Error(error.message);
        }
    }
};

app.post('/api/translate', async (req, res) => {
    try {
        const { text, from, to } = req.body;
        const result = await Jawa.translate(text, { from, to });
        res.json({ success: true, result });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.post('/api/aksara', async (req, res) => {
    try {
        const { text, direction } = req.body;
        const result = await Jawa.aksara(text, { direction });
        res.json({ success: true, result });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/developer', (req, res) => {
    res.sendFile(path.join(publicDir, 'developer.html'));
});

app.use('/api', (req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint tidak ditemukan' });
});

app.use((req, res) => {
    res.status(404).sendFile(path.join(publicDir, '404.html'));
});

app.use((err, req, res, next) => {
    res.status(400).json({ success: false, error: 'Permintaan tidak valid' });
});

if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Translate Jawa berjalan di http://localhost:${port}`));
}

module.exports = app;
