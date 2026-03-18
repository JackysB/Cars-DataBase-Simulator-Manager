const express = require("express")
const Datastore = require('nedb')
const hbs = require('express-handlebars');
const app = express()
const path = require("path")
const PORT = 4000
app.use(express.urlencoded({
    extended: true
}));
const db = new Datastore({
    filename: 'data/database.db',
    autoload: true,
})
app.get('/', (req, res) => {
    res.render('index.hbs');
})
app.post('/addCars', (req, res) => {
    const car = {
        ubezpieczony: req.body.ubezpieczony == "on" ? "TAK" : "NIE",
        benzyna: req.body.benzyna == "on" ? "TAK" : "NIE",
        uszkodzony: req.body.uszkodzony == "on" ? "TAK" : "NIE",
        naped4x4: req.body.naped4x4 == "on" ? "TAK" : "NIE",
    }
    db.insert(car, (err, newDoc) => {
        res.render('add.hbs', { context: `new car with id = ${newDoc._id} added to database` });
    })
})

app.get("/deleteAll", (req, res) => {
    db.remove({}, { multi: true }, function (err, numRemoved) { });
    db
        .find({})
        .exec((err, docs) => {
            res.render('delete.hbs', { context: docs, message: "removed all records" });
        })
})
app.get("/deleteCar", (req, res) => {
    const data = req.query.del
    db.remove({ _id: data })
    db
        .find({})
        .exec((err, docs) => {
            res.render('delete.hbs', { context: docs, message: `removed record id = ${data}` });
        })
})
app.get("/deleteSelected", (req, res) => {
    const data = req.query.cb
    let removed = 0
    if (data == undefined) {
        db
            .find({})
            .exec((err, docs) => {
                res.render('delete.hbs', { context: docs, message: `no records deleted` });
            })
    }
    else if (typeof data == "string") {
        db.remove({ _id: data })
        db
            .find({})
            .exec((err, docs) => {
                res.render('delete.hbs', { context: docs, message: `removed record id = ${data}` });
            })
    }
    else if (typeof data == "object") {
        data.forEach(element => {
            db.remove({ _id: element })
            removed += 1
        })
        db
            .find({})
            .exec((err, docs) => {
                res.render('delete.hbs', { context: docs, message: `removed ${removed} records` });
            })
    }
})
app.get("/editCar", (req, res) => {
    const data = req.query.ed
    let database = []
    db.find({}, function (err, docs) {
        docs.map(element => {
            if (data == element._id) {
                database.push({
                    _id: element._id,
                    ubezpieczony: element.ubezpieczony,
                    benzyna: element.benzyna,
                    uszkodzony: element.uszkodzony,
                    naped4x4: element.naped4x4,
                    edit: true,
                })
            }
            else {
                database.push({
                    _id: element._id,
                    ubezpieczony: element.ubezpieczony,
                    benzyna: element.benzyna,
                    uszkodzony: element.uszkodzony,
                    naped4x4: element.naped4x4,
                })
            }
        })
        res.render('edit.hbs', { context: database });
    })
})
app.get('/updateCar', (req, res) => {
    db.update({ _id: req.query.id }, {
        $set: {
            ubezpieczony: req.query.ubezpieczony,
            benzyna: req.query.benzyna,
            uszkodzony: req.query.uszkodzony,
            naped4x4: req.query.naped4x4,
        }
    }, {}, function (err, numUpdated) { });
    db
        .find({})
        .exec((err, docs) => {
            res.render('edit.hbs', { context: docs });
        })
})
app.get('/editCars', (req, res) => {
    db
        .find({})
        .exec((err, docs) => {
            res.render('edit.hbs', { context: docs });
        })
})

app.get('/:page', (req, res) => {
    let page = req.params.page
    switch (page) {
        case "addCars":
            res.render('add.hbs');
            break;
        case "carsList":
            db
                .find({})
                .exec((err, docs) => {
                    res.render('list.hbs', { context: docs });
                })
            break;
        case "deleteCars":
            db
                .find({})
                .exec((err, docs) => {
                    res.render('delete.hbs', { context: docs });
                })
            break;
        case "editCars":
            db
                .find({})
                .exec((err, docs) => {
                    res.render('edit.hbs', { context: docs });
                })
            break;
        default:
            break;
    }
})
app.set('views', path.join(__dirname, 'views'))
app.engine('hbs', hbs({
    defaultLayout: 'main.hbs',
    extname: '.hbs',
    partialsDir: 'views/partials',
}))
app.set('view engine', 'hbs')
app.use(express.static('static'))
app.listen(PORT, function () {
    console.log("start serwera na porcie " + PORT)
})