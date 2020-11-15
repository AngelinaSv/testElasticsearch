module.exports = class GetArticles {
    get() {
        throw new Error(`Class ${constructor.name} uses as interface. Method get is abstract.`);
    }
}