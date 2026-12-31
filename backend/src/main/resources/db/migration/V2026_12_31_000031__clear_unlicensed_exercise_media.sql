UPDATE exercises SET image_path = NULL WHERE image_path IN (
    '/exercises/images/a555a9b3d04507f42d7c9700cd8de0c0hack-invertido.jpg',
    '/exercises/images/dcd49b15f84637132afac715f42313f0leg-press.jpg',
    '/exercises/images/8204e14c77d0a8c6cbf5de7e61c12881leg-45-unilateral.jpg',
    '/exercises/images/1a5eedf5f6cc4ae4949222f77ce71263crucifixo-maquina.jpg',
    '/exercises/images/8493570ecf191e64188ab5a9585690e6rosca-martelo-alternada.jpg',
    '/exercises/images/491caa5bd71bbf957f0cc2f725b75fa0frances-na-polia-baixa.jpg',
    '/exercises/images/2ab7fd92d340c4910d3852cea67c049belevacao-unilateral-inclinado.jpg',
    '/exercises/images/37cc07effba585bae9f4441bd112aab2elevacao-frontal-alternado.jpg'
);

UPDATE exercises SET gif_path = NULL WHERE gif_path IN (
    '/exercises/gifs/26bb2554b8ad176548f1b6d76a8e3dc9hack-invertido.gif',
    '/exercises/gifs/9fb84cb02b1b0623b62a787e558c297eleg-press.gif',
    '/exercises/gifs/923a53458fc4c9956b7398c9df8ca793leg-45-unilateral.gif',
    '/exercises/gifs/fab3c7b109142a8a304744241d90cd8frosca-martelo-alternada.gif',
    '/exercises/gifs/78a09ce8c69f31b3a3e72d8071bdf1b9frances-na-polia-baixa.gif',
    '/exercises/gifs/a66e0763a53cb02f8c217c8a09d9754celevacao-unilateral-inclinado.gif',
    '/exercises/gifs/35c6cccab9cc2269619ef0799caef9e3elevacao-frontal-alternado.gif'
);
