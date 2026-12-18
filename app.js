require('dotenv').config();
const express = require('express');
const path = require('path');
const layouts = require('express-ejs-layouts');
const { sequelize } = require('./models');
const seed = require('./utils/seed');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(layouts);
app.set('layout', 'layout');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', require('./routes/home'));
app.use('/', require('./routes/game'));
app.use('/stasiun', require('./routes/stasiun'));
app.use('/inspeksi', require('./routes/inspeksi'));

(async () => {
  await sequelize.sync();
  await seed();
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`HazardHunt berjalan di http://localhost:${port}`));
})();
