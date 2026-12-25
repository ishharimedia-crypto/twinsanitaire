// Twin Sanitaire — configuration et données de démonstration.
// Les données réelles viennent de Firestore (projet sanitaire-pro) dès que
// le programme du magasin publie le catalogue. En attendant, le site affiche
// ce catalogue de démonstration pour montrer le rendu final.
window.TS_CONFIG = {
  shopName: 'Twin Sanitaire',
  whatsapp: '212638947561',
  whatsappDisplay: '06 38 94 75 61',
  instagram: 'https://www.instagram.com/twinsanitaire/',
  firebase: {
    apiKey: 'AIzaSyALjeNVwTMuF7WXpBmB2VgIKISFmg_vJ1o',
    projectId: 'sanitaire-pro'
  }
};
window.TS_CATEGORIES = [{"id": "bath", "name": "Robinetterie de salle de bain"}, {"id": "shower", "name": "Robinetterie de douche"}, {"id": "kitchen", "name": "Robinetterie de cuisine"}, {"id": "tub", "name": "Robinetterie bain et jacuzzi"}, {"id": "san", "name": "Sanitaire"}, {"id": "tubs", "name": "Baignoires et cabines de douche"}, {"id": "furniture", "name": "Meubles de salle de bain"}, {"id": "mirrors", "name": "Miroirs de salle de bain"}, {"id": "acc", "name": "Accessoires de salle de bain"}, {"id": "plumbing", "name": "Raccords et plomberie"}, {"id": "pumps", "name": "Pompes et réservoirs d'eau"}, {"id": "filters", "name": "Filtres à eau"}];
window.TS_DEMO = [
 {
  "id": "demo-san-005",
  "name": "Mitigeur encastré lavabo",
  "cat": "bath",
  "brand": "Roca",
  "priceCentimes": 235000,
  "inStock": true,
  "img": "assets/demo/demo-01.jpg",
  "desc": "Robinetterie de salle de bain au design soigné, finition durable et cartouche céramique pour un réglage précis de la température et du débit."
 },
 {
  "id": "demo-san-018",
  "name": "Mitigeur lavabo encastré mural",
  "cat": "bath",
  "brand": "Ideal Standard",
  "priceCentimes": 235000,
  "inStock": true,
  "img": "assets/demo/demo-02.jpg",
  "desc": "Robinetterie de salle de bain au design soigné, finition durable et cartouche céramique pour un réglage précis de la température et du débit."
 },
 {
  "id": "demo-san-028",
  "name": "Colonne de douche thermostatique",
  "cat": "shower",
  "brand": "Grohe",
  "priceCentimes": 375000,
  "inStock": true,
  "img": "assets/demo/demo-03.jpg",
  "desc": "Solution de douche complète au confort optimal, jet généreux et finitions résistantes au calcaire, pensée pour un usage quotidien."
 },
 {
  "id": "demo-san-046",
  "name": "Mitigeur douche thermostatique encastré",
  "cat": "shower",
  "brand": "Grohe",
  "priceCentimes": 250000,
  "inStock": false,
  "img": "assets/demo/demo-04.jpg",
  "desc": "Solution de douche complète au confort optimal, jet généreux et finitions résistantes au calcaire, pensée pour un usage quotidien."
 },
 {
  "id": "demo-san-060",
  "name": "Mitigeur cuisine professionnel type ressort",
  "cat": "kitchen",
  "brand": "Grohe",
  "priceCentimes": 196000,
  "inStock": true,
  "img": "assets/demo/demo-05.jpg",
  "desc": "Mitigeur de cuisine ergonomique, bec orientable et mousseur économe en eau, idéal pour un usage intensif au quotidien."
 },
 {
  "id": "demo-san-054",
  "name": "Mitigeur cuisine avec filtre / eau filtrée",
  "cat": "kitchen",
  "brand": "Franke",
  "priceCentimes": 129500,
  "inStock": true,
  "img": "assets/banner-kitchen.jpg",
  "desc": "Mitigeur de cuisine ergonomique, bec orientable et mousseur économe en eau, idéal pour un usage intensif au quotidien."
 },
 {
  "id": "demo-san-068",
  "name": "Robinet bain sur pied (autoportant)",
  "cat": "tub",
  "brand": "Grohe",
  "priceCentimes": 425000,
  "inStock": true,
  "img": "assets/demo/demo-07.jpg",
  "desc": "Robinetterie de baignoire haut de gamme, finition premium et débit généreux pour un remplissage rapide et confortable."
 },
 {
  "id": "demo-san-075",
  "name": "Robinet baignoire îlot",
  "cat": "tub",
  "brand": "Grohe",
  "priceCentimes": 425000,
  "inStock": true,
  "img": "assets/demo/demo-08.jpg",
  "desc": "Robinetterie de baignoire haut de gamme, finition premium et débit généreux pour un remplissage rapide et confortable."
 },
 {
  "id": "demo-san-390",
  "name": "WC intelligent",
  "cat": "san",
  "brand": "Geberit",
  "priceCentimes": 1150000,
  "inStock": true,
  "img": "assets/demo/demo-09.jpg",
  "desc": "Sanitaire moderne aux lignes épurées, céramique de qualité facile à entretenir et économie d'eau à chaque utilisation."
 },
 {
  "id": "demo-san-091",
  "name": "Double vasque",
  "cat": "san",
  "brand": "Roca",
  "priceCentimes": 320000,
  "inStock": true,
  "img": "assets/demo/demo-10.jpg",
  "desc": "Sanitaire moderne aux lignes épurées, céramique de qualité facile à entretenir et économie d'eau à chaque utilisation."
 },
 {
  "id": "demo-san-112",
  "name": "Baignoire en résine de pierre",
  "cat": "tubs",
  "brand": "Porcelanosa",
  "priceCentimes": 2750000,
  "inStock": false,
  "img": "assets/demo/demo-11.jpg",
  "desc": "Baignoire au design sculptural, matière noble agréable au toucher et excellente conservation de la chaleur de l'eau."
 },
 {
  "id": "demo-san-106",
  "name": "Baignoire îlot autoportante",
  "cat": "tubs",
  "brand": "Roca",
  "priceCentimes": 1400000,
  "inStock": true,
  "img": "assets/demo/demo-12.jpg",
  "desc": "Baignoire au design sculptural, matière noble agréable au toucher et excellente conservation de la chaleur de l'eau."
 },
 {
  "id": "demo-san-141",
  "name": "Meuble vasque double",
  "cat": "acc",
  "brand": "Roca",
  "priceCentimes": 375000,
  "inStock": true,
  "img": "assets/demo/demo-13.jpg",
  "desc": "Accessoire de salle de bain pratique et élégant, matériaux résistants à l'humidité pour une longue durée de vie."
 },
 {
  "id": "demo-san-187",
  "name": "Miroir double vasque",
  "cat": "mirrors",
  "brand": "",
  "priceCentimes": 250000,
  "inStock": true,
  "img": "assets/demo/demo-15.jpg",
  "desc": "Miroir de salle de bain au rendu lumineux, finition soignée qui agrandit visuellement l'espace."
 },
 {
  "id": "demo-san-161",
  "name": "Armoire de toilette LED",
  "cat": "mirrors",
  "brand": "Creavit",
  "priceCentimes": 190000,
  "inStock": true,
  "img": "assets/demo/demo-16.jpg",
  "desc": "Miroir de salle de bain au rendu lumineux, finition soignée qui agrandit visuellement l'espace."
 },
 {
  "id": "demo-san-323",
  "name": "Réservoir de chasse WC",
  "cat": "plumbing",
  "brand": "Grohe",
  "priceCentimes": 65000,
  "inStock": true,
  "img": "assets/demo/demo-17.jpg",
  "desc": "Équipement de plomberie fiable et robuste, conçu pour une installation durable et sans souci."
 },
 {
  "id": "demo-san-300",
  "name": "Machine à souder tubes PPR",
  "cat": "plumbing",
  "brand": "Makute",
  "priceCentimes": 56500,
  "inStock": false,
  "img": "assets/demo/demo-18.jpg",
  "desc": "Équipement de plomberie fiable et robuste, conçu pour une installation durable et sans souci."
 },
 {
  "id": "demo-san-358",
  "name": "Pompe de puits / forage",
  "cat": "pumps",
  "brand": "Pedrollo",
  "priceCentimes": 375000,
  "inStock": true,
  "img": "assets/demo/demo-21.jpg",
  "desc": "Équipement de pompage et de stockage d'eau robuste, adapté aux besoins domestiques et professionnels."
 },
 {
  "id": "demo-san-363",
  "name": "Réservoir d'eau plastique 5000 L",
  "cat": "pumps",
  "brand": "ACS Composites",
  "priceCentimes": 365000,
  "inStock": true,
  "img": "assets/demo/demo-22.jpg",
  "desc": "Équipement de pompage et de stockage d'eau robuste, adapté aux besoins domestiques et professionnels."
 },
 {
  "id": "demo-san-370",
  "name": "Osmoseur",
  "cat": "filters",
  "brand": "AQUABO",
  "priceCentimes": 180000,
  "inStock": true,
  "img": "assets/demo/demo-23.jpg",
  "desc": "Système de filtration d'eau pour une eau plus pure au quotidien, cartouches faciles à remplacer."
 },
 {
  "id": "demo-san-366",
  "name": "Filtre à eau domestique",
  "cat": "filters",
  "brand": "General",
  "priceCentimes": 75000,
  "inStock": true,
  "img": "assets/demo/demo-24.jpg",
  "desc": "Système de filtration d'eau pour une eau plus pure au quotidien, cartouches faciles à remplacer."
 },
 {
  "id": "demo-san-446",
  "name": "Meuble vasque suspendu 120 cm double vasque 4 tiroirs premium",
  "cat": "furniture",
  "brand": "Roca",
  "priceCentimes": 725000,
  "inStock": false,
  "img": "assets/demo/demo-25.jpg",
  "desc": "Meuble de salle de bain au design contemporain, rangements généreux et matériaux résistants à l'humidité."
 },
 {
  "id": "demo-san-473",
  "name": "Plan vasque en marbre",
  "cat": "furniture",
  "brand": "Roca",
  "priceCentimes": 660000,
  "inStock": true,
  "img": "assets/demo/demo-26.jpg",
  "desc": "Meuble de salle de bain au design contemporain, rangements généreux et matériaux résistants à l'humidité."
 }
];
