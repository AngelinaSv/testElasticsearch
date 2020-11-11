const express = require('express');
const router = express.Router();
const { 
    postArticles, 
    getArticles,
} = require('./ny_article_service');

router.post('', async (req, res) => {
    const string = req.body.string;
    const result = await postArticles(string);
    res.send(result);
});

router.get('', async (req, res) => {
    const limit = req.query.limit || 10;
    const result = await getArticles(limit);
    res.send(result);
});

module.exports = router;