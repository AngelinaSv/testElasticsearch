const getClient = require('../elastic_connect');
const needle = require('needle');
const { v4: uuidv4 } = require('uuid');
const indexName = 'articles';

async function postArticles(queryString) {
    if (!queryString || queryString === '') {
        throw new Error('Empty query string');
    }

    const client = await getClient();
    await createIndexArtile(indexName, client);

    const url = `https://api.nytimes.com/svc/search/v2/articlesearch.json?q=${queryString}&api-key=${process.env.NY_TIMES_ARTICLE_API_KEY}`;
    const { body: { response } } = await needle('get', url);

    if (!response.docs.length) {
        throw new Error('There are no articles');
    }
    const dataset = response.docs.slice(0, 3).map((currentArticle) => {
        const {
            abstract,
            web_url,
            snippet,
            lead_paragraph,
            source,
            keywords,
            pub_date,
            news_desk,
            section_name,
            subsection_name,
            type_of_material
        } = currentArticle;
        return {
            id: uuidv4(),
            creation_date: new Date(),
            abstract,
            web_url,
            snippet,
            lead_paragraph,
            source,
            keywords,
            pub_date,
            news_desk,
            section_name,
            subsection_name,
            type_of_material
        };
    });

    const body = dataset.flatMap(doc => [{ index: { _index: indexName } }, doc]);
    await client.bulk({ refresh: true, body });

    return response.docs;
}

async function getArticles(limit) {
    const client = await getClient();
    const response = await client.search({
        index: indexName,
        body: {
            from: 0,
            size: limit,
            query: {
                match_all: {}
            },
            sort: [{
                creation_date: {
                    order: "desc"
                }
            }]
        }
    });

    return response.hits.hits;
}

async function createIndexArtile(indexName, client) {
    const body = {
        mappings: {
            properties:{
                id: { type: "text" },
                creation_date: {
                    type: "date",
                    format: "dateOptionalTime"
                  },
                abstract: { type: "text" },
                web_url: { type: "text" },
                snippet: { type: "text" },
                lead_paragraph: { type: "text" },
                source: { type: "text" },
                keywords: { type: "nested" },
                pub_date: { type: "date" },
                news_desk: { type: "text" },
                section_name: { type: "text" },
                subsection_name: { type: "text" },
                type_of_material: { type: "text" },
            }
        }
    }

    const indexExist = await checkIndexExist(client, indexName);
    if (!indexExist) {
        client.indices.create({index: indexName, body});
    }
}


function checkIndexExist(client, index) {
    return new Promise((res, rej) => {
        client.indices.exists({ index }, (err, response, status) => {
            if (err) {
                rej(err);
            } else {
                console.log(response);
                console.log(status);
                res(response);
            }
        });
    });
}

module.exports = {
    postArticles,
    getArticles,
}