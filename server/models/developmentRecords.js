// Exclude generated activity from public ratings, fulfilment, account queries and reports outside development.
export default function developmentRecords(schema) {
    schema.add({ developmentOnly: { type: Boolean, select: false } });
    schema.pre(/^(find|countDocuments|distinct|update|delete|replaceOne)/, function () {
        if (process.env.NODE_ENV !== 'development') this.where({ developmentOnly: { $ne: true } });
    });
    schema.pre('aggregate', function () {
        if (process.env.NODE_ENV !== 'development') this.pipeline().unshift({ $match: { developmentOnly: { $ne: true } } });
    });
}
