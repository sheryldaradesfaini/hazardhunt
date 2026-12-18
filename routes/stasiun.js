const router = require('express').Router();
const { Stasiun } = require('../models');

router.post('/', async (req, res) => {
  await Stasiun.create({ nama: req.body.nama, deskripsi: req.body.deskripsi });
  res.redirect('/lab');
});
router.get('/:id/edit', async (req, res) => {
  const s = await Stasiun.findByPk(req.params.id);
  if (!s) return res.redirect('/lab');
  res.render('stasiun_form', { s });
});
router.post('/:id', async (req, res) => {
  await Stasiun.update({ nama: req.body.nama, deskripsi: req.body.deskripsi }, { where: { id: req.params.id } });
  res.redirect('/lab');
});
router.post('/:id/hapus', async (req, res) => {
  const s = await Stasiun.findByPk(req.params.id);
  if (s) await s.destroy();
  res.redirect('/lab');
});
module.exports = router;
