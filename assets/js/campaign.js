window.AMUI_CAMPAIGN = {
  enabled: true,
  startsAt: "2026-12-01",
  endsAt: "2027-01-07",
  reservationDeadline: "2026-12-29",
  deliveryStartDate: "2026-12-30",
  deliveryDate: "2026-12-31",
  reservationsClosedMessage: "Finalizó el plazo de pedidos de Año Nuevo. Consultá disponibilidad por WhatsApp.",
  category: "Especial Año Nuevo",
  editionLabel: "Edición especial · Año Nuevo 2027",
  seoTitle: "Año Nuevo 2027 | Promociones Artesanales en Río Cuarto | AMUI",
  seoDescription: "Promociones de Año Nuevo 2027 de AMUI en Río Cuarto: budines rellenos, pan dulce y bombones artesanales. Consultá y reservá por WhatsApp.",
  defaultSeoTitle: "Pastelería artesanal en Río Cuarto | AMUI",
  defaultSeoDescription: "Productos artesanales dulces y salados en Río Cuarto. Consultá disponibilidad y pedí por WhatsApp a AMUI.",
  reservationMessage: "¡Ya podés reservar tus pedidos de Año Nuevo!",
  showcaseTitle: "Año nuevo 2027",
  featuredProductIds: [36, 37, 38, 39, 40, 41, 42, 43],
  products: [
    {
      id: 36,
      name: "Pan dulce artesanal",
      category: "Especial Año Nuevo",
      price: 16850,
      description: "Pan dulce elaborado artesanalmente y con decoración especial para las fiestas. Tradición, calidad artesanal y calidez familiar para compartir.",
      cardDescription: "Pan dulce artesanal decorado para las fiestas, con tradición y calidez familiar.",
      photos: [
        "assets/images/products/navidad-pan-dulce-entero.jpeg",
        "assets/images/products/navidad-pan-dulce-detalle.jpeg",
        "assets/images/products/navidad-pan-dulce-corte.jpeg",
        "assets/images/products/navidad-pan-dulce-fetas.jpeg",
        "assets/images/products/navidad-pan-dulce-porcion.jpeg",
        "assets/images/products/navidad-pan-dulce-corte-detalle.jpeg"
      ],
      photoAlt: "Pan dulce artesanal AMUI decorado para las fiestas",
      photoAlts: [
        "Pan dulce artesanal AMUI decorado con chocolate",
        "Detalle del pan dulce artesanal AMUI",
        "Pan dulce artesanal AMUI cortado, con relleno y decoración de chocolate",
        "Porciones de pan dulce artesanal AMUI",
        "Pan dulce artesanal AMUI presentado en porciones",
        "Detalle del interior del pan dulce artesanal AMUI"
      ],
      showInCatalog: false,
      campaign: true
    },
    {
      id: 37,
      name: "2 budines artesanales",
      category: "Especial Año Nuevo",
      price: 16000,
      description: "Dos budines artesanales para compartir durante las fiestas.",
      cardDescription: "Dos budines artesanales para compartir.",
      photo: "assets/images/products/budin-naranja.jpeg",
      photoAlt: "Budín artesanal de naranja",
      showInCatalog: false,
      campaign: true
    },
    {
      id: 38,
      name: "Budín relleno de Nutella + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 29900,
      description: "Budín relleno de Nutella. Incluye un budín artesanal de regalo.",
      photos: [
        "assets/images/products/budin-nutella-1.jpeg",
        "assets/images/products/budin-nutella-4.jpeg",
        "assets/images/products/budin-nutella-2.jpeg",
        "assets/images/products/budin-artesanal-regalo.jpeg"
      ],
      photoAlt: "Budín relleno de Nutella decorado con chocolate",
      photoAlts: [
        "Budín relleno de Nutella decorado con chocolate",
        "Interior del budín relleno de Nutella",
        "Otra vista del budín relleno de Nutella",
        "Budín artesanal glaseado de regalo"
      ],
      showInCatalog: false,
      campaign: true
    },
    {
      id: 39,
      name: "Budín relleno de Bon o Bon + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 25800,
      description: "Budín relleno de Bon o Bon. Incluye un budín artesanal de regalo.",
      photos: [
        "assets/images/products/budin-bon-o-bon-1.jpeg",
        "assets/images/products/budin-bon-o-bon-4.jpeg",
        "assets/images/products/budin-bon-o-bon-5.jpeg",
        "assets/images/products/budin-artesanal-regalo.jpeg"
      ],
      photoAlt: "Budín relleno de Bon o Bon con cobertura blanca y bombones",
      photoAlts: [
        "Budín relleno de Bon o Bon decorado para Año Nuevo",
        "Interior del budín relleno de Bon o Bon",
        "Porción del budín relleno de Bon o Bon",
        "Budín artesanal glaseado de regalo"
      ],
      showInCatalog: false,
      campaign: true
    },
    {
      id: 40,
      name: "Promo Nutella + pan dulce + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 46500,
      description: "Budín relleno de Nutella y pan dulce artesanal. Incluye un budín artesanal de regalo.",
      showInCatalog: false,
      campaign: true
    },
    {
      id: 41,
      name: "Promo Bon o Bon + pan dulce + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 41800,
      description: "Budín relleno de Bon o Bon y pan dulce artesanal. Incluye un budín artesanal de regalo.",
      showInCatalog: false,
      campaign: true
    },
    {
      id: 42,
      name: "Promo Nutella + caja de bombones + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 39900,
      description: "Budín relleno de Nutella y caja de bombones. Incluye un budín artesanal de regalo.",
      showInCatalog: false,
      campaign: true
    },
    {
      id: 43,
      name: "Promo Bon o Bon + caja de bombones + budín artesanal de regalo",
      category: "Especial Año Nuevo",
      price: 35800,
      description: "Budín relleno de Bon o Bon y caja de bombones. Incluye un budín artesanal de regalo.",
      showInCatalog: false,
      campaign: true
    }
  ]
};

const campaignProductsById = new Map(window.AMUI_CAMPAIGN.products.map((product) => [product.id, product]));
const nutellaBudin = campaignProductsById.get(38);
const bonOBonBudin = campaignProductsById.get(39);
const panDulce = campaignProductsById.get(36);
const cajaBombones = {
  photos: ["assets/images/products/navidad-bombones-artesanales.jpeg"],
  photoAlts: ["Caja de bombones artesanales de chocolate blanco y con leche"]
};
const artesanalBudinGift = {
  photos: ["assets/images/products/budin-artesanal-regalo.jpeg"],
  photoAlts: ["Budín artesanal glaseado de regalo"]
};
const selectPhotos = (product, indexes) => ({
  photos: indexes.map((index) => product.photos[index]),
  photoAlts: indexes.map((index) => product.photoAlts[index])
});
[
  { id: 40, budin: nutellaBudin, complement: panDulce },
  { id: 41, budin: bonOBonBudin, complement: panDulce },
  { id: 42, budin: nutellaBudin, complement: cajaBombones },
  { id: 43, budin: bonOBonBudin, complement: cajaBombones }
].forEach(({ id, budin, complement }) => {
  const promo = campaignProductsById.get(id);
  const budinPhotos = selectPhotos(budin, [0, 1]);
  const complementPhotos = selectPhotos(complement, [0]);
  promo.photos = [...budinPhotos.photos, ...complementPhotos.photos, ...artesanalBudinGift.photos];
  promo.photoAlt = budinPhotos.photoAlts[0];
  promo.photoAlts = [...budinPhotos.photoAlts, ...complementPhotos.photoAlts, ...artesanalBudinGift.photoAlts];
});

window.AMUI_CAMPAIGN.products.forEach((product) => {
  product.category = window.AMUI_CAMPAIGN.category;
});
window.AMUI_PRODUCTS.push(...window.AMUI_CAMPAIGN.products);
