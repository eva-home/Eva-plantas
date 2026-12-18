// EVA · datos por especie (etapa 1).
// sci = nombre científico · wiki = título para buscar la foto en Wikipedia
// dry = [bajo, típico, alto]: puntos de % de humedad que baja por día. Son valores INICIALES aproximados;
// EVA los reemplaza poco a poco con los registros reales de cada usuario.
window.EVA_ESPECIES = {
"Agave":{
"sci":"Agave",
"wiki":"Agave",
"dry":[
1.0,
2.0,
3.0
]
},
"Aglaonema":{
"sci":"Aglaonema",
"wiki":"Aglaonema",
"dry":[
1.5,
2.5,
4.0
]
},
"Albahaca":{
"sci":"Ocimum basilicum",
"wiki":"Ocimum basilicum",
"dry":[
3.0,
5.0,
7.5
]
},
"Alegría del hogar (Impatiens)":{
"sci":"Impatiens walleriana",
"wiki":"Impatiens walleriana",
"dry":[
3.0,
4.5,
6.5
]
},
"Alocasia":{
"sci":"Alocasia",
"wiki":"Alocasia",
"dry":[
2.5,
4.0,
6.0
]
},
"Aloe vera (sábila)":{
"sci":"Aloe vera",
"wiki":"Aloe vera",
"dry":[
1.0,
1.5,
2.5
]
},
"Anturio":{
"sci":"Anthurium andraeanum",
"wiki":"Anthurium andraeanum",
"dry":[
2.5,
4.0,
6.0
]
},
"Árbol de jade":{
"sci":"Crassula ovata",
"wiki":"Crassula ovata",
"dry":[
1.0,
1.5,
2.5
]
},
"Aspidistra":{
"sci":"Aspidistra elatior",
"wiki":"Aspidistra elatior",
"dry":[
1.0,
2.0,
3.0
]
},
"Azalea":{
"sci":"Rhododendron simsii",
"wiki":"Rhododendron simsii",
"dry":[
3.0,
4.5,
6.5
]
},
"Begonia":{
"sci":"Begonia",
"wiki":"Begonia",
"dry":[
1.5,
2.5,
4.0
]
},
"Bromelia":{
"sci":"Bromeliaceae",
"wiki":"Bromeliaceae",
"dry":[
1.5,
2.5,
4.0
]
},
"Buganvilia":{
"sci":"Bougainvillea",
"wiki":"Bougainvillea",
"dry":[
2.0,
3.0,
5.0
]
},
"Cactus":{
"sci":"Cactaceae",
"wiki":"Cactaceae",
"dry":[
1.0,
2.0,
3.0
]
},
"Cactus de Navidad":{
"sci":"Schlumbergera",
"wiki":"Schlumbergera",
"dry":[
1.5,
2.5,
4.0
]
},
"Cala (Zantedeschia)":{
"sci":"Zantedeschia aethiopica",
"wiki":"Zantedeschia aethiopica",
"dry":[
3.0,
4.5,
6.5
]
},
"Calathea":{
"sci":"Calathea",
"wiki":"Calathea",
"dry":[
2.5,
4.0,
6.0
]
},
"Cebollín":{
"sci":"Allium schoenoprasum",
"wiki":"Allium schoenoprasum",
"dry":[
3.0,
5.0,
7.5
]
},
"Ciclamen":{
"sci":"Cyclamen persicum",
"wiki":"Cyclamen persicum",
"dry":[
2.5,
4.0,
6.0
]
},
"Cilantro":{
"sci":"Coriandrum sativum",
"wiki":"Coriandrum sativum",
"dry":[
3.0,
5.0,
7.5
]
},
"Cinta (planta araña)":{
"sci":"Chlorophytum comosum",
"wiki":"Chlorophytum comosum",
"dry":[
1.5,
2.5,
4.0
]
},
"Clavel":{
"sci":"Dianthus caryophyllus",
"wiki":"Dianthus caryophyllus",
"dry":[
2.0,
3.0,
5.0
]
},
"Clivia":{
"sci":"Clivia miniata",
"wiki":"Clivia miniata",
"dry":[
1.5,
2.5,
4.0
]
},
"Collar de perlas":{
"sci":"Curio rowleyanus",
"wiki":"Curio rowleyanus",
"dry":[
1.0,
1.5,
2.5
]
},
"Croton":{
"sci":"Codiaeum variegatum",
"wiki":"Codiaeum variegatum",
"dry":[
3.0,
5.0,
7.5
]
},
"Dieffenbachia":{
"sci":"Dieffenbachia",
"wiki":"Dieffenbachia",
"dry":[
1.5,
2.5,
4.0
]
},
"Dracaena":{
"sci":"Dracaena",
"wiki":"Dracaena",
"dry":[
1.5,
2.5,
4.0
]
},
"Echeveria":{
"sci":"Echeveria",
"wiki":"Echeveria",
"dry":[
1.0,
2.0,
3.0
]
},
"Ficus benjamina":{
"sci":"Ficus benjamina",
"wiki":"Ficus benjamina",
"dry":[
1.5,
2.5,
4.0
]
},
"Ficus lyrata":{
"sci":"Ficus lyrata",
"wiki":"Ficus lyrata",
"dry":[
1.5,
2.5,
4.0
]
},
"Filodendro":{
"sci":"Philodendron",
"wiki":"Philodendron",
"dry":[
1.5,
2.5,
4.0
]
},
"Fitonia":{
"sci":"Fittonia albivenis",
"wiki":"Fittonia albivenis",
"dry":[
2.5,
4.0,
6.0
]
},
"Frutilla":{
"sci":"Fragaria × ananassa",
"wiki":"Fragaria × ananassa",
"dry":[
3.0,
5.0,
7.5
]
},
"Gardenia":{
"sci":"Gardenia jasminoides",
"wiki":"Gardenia jasminoides",
"dry":[
2.5,
4.0,
6.0
]
},
"Geranio":{
"sci":"Pelargonium",
"wiki":"Pelargonium",
"dry":[
2.0,
3.0,
5.0
]
},
"Gerbera":{
"sci":"Gerbera jamesonii",
"wiki":"Gerbera jamesonii",
"dry":[
3.0,
5.0,
7.5
]
},
"Gomero (Ficus elástica)":{
"sci":"Ficus elastica",
"wiki":"Ficus elastica",
"dry":[
1.5,
2.5,
4.0
]
},
"Haworthia":{
"sci":"Haworthia",
"wiki":"Haworthia",
"dry":[
1.0,
1.5,
2.5
]
},
"Helecho":{
"sci":"Nephrolepis exaltata",
"wiki":"Nephrolepis exaltata",
"dry":[
2.0,
3.0,
5.0
]
},
"Hibisco":{
"sci":"Hibiscus rosa-sinensis",
"wiki":"Hibiscus rosa-sinensis",
"dry":[
3.0,
5.0,
7.5
]
},
"Hiedra":{
"sci":"Hedera helix",
"wiki":"Hedera helix",
"dry":[
1.5,
2.5,
4.0
]
},
"Hortensia":{
"sci":"Hydrangea macrophylla",
"wiki":"Hydrangea macrophylla",
"dry":[
3.0,
4.5,
6.5
]
},
"Hoya (flor de cera)":{
"sci":"Hoya carnosa",
"wiki":"Hoya carnosa",
"dry":[
1.0,
1.5,
2.5
]
},
"Jazmín":{
"sci":"Jasminum",
"wiki":"Jasminum",
"dry":[
3.0,
5.0,
7.5
]
},
"Kalanchoe":{
"sci":"Kalanchoe blossfeldiana",
"wiki":"Kalanchoe blossfeldiana",
"dry":[
1.0,
2.0,
3.0
]
},
"Kentia":{
"sci":"Howea forsteriana",
"wiki":"Howea forsteriana",
"dry":[
1.5,
2.5,
4.0
]
},
"Lavanda":{
"sci":"Lavandula",
"wiki":"Lavandula",
"dry":[
1.0,
2.0,
3.0
]
},
"Lechuga":{
"sci":"Lactuca sativa",
"wiki":"Lactuca sativa",
"dry":[
3.0,
4.5,
6.5
]
},
"Lengua de suegra (Sansevieria)":{
"sci":"Dracaena trifasciata",
"wiki":"Dracaena trifasciata",
"dry":[
1.0,
1.5,
2.5
]
},
"Limonero (maceta)":{
"sci":"Citrus × limon",
"wiki":"Citrus × limon",
"dry":[
3.0,
5.0,
7.5
]
},
"Maranta":{
"sci":"Maranta leuconeura",
"wiki":"Maranta leuconeura",
"dry":[
2.5,
4.0,
6.0
]
},
"Margarita":{
"sci":"Argyranthemum frutescens",
"wiki":"Argyranthemum frutescens",
"dry":[
3.0,
5.0,
7.5
]
},
"Menta":{
"sci":"Mentha",
"wiki":"Mentha",
"dry":[
3.0,
4.5,
6.5
]
},
"Monstera":{
"sci":"Monstera deliciosa",
"wiki":"Monstera deliciosa",
"dry":[
1.5,
2.5,
4.0
]
},
"Nolina (pata de elefante)":{
"sci":"Beaucarnea recurvata",
"wiki":"Beaucarnea recurvata",
"dry":[
1.0,
1.5,
2.5
]
},
"Orégano":{
"sci":"Origanum vulgare",
"wiki":"Origanum vulgare",
"dry":[
1.0,
2.0,
3.0
]
},
"Orquídea (Phalaenopsis)":{
"sci":"Phalaenopsis",
"wiki":"Phalaenopsis",
"dry":[
1.5,
2.5,
4.0
]
},
"Pachira (árbol del dinero)":{
"sci":"Pachira aquatica",
"wiki":"Pachira aquatica",
"dry":[
1.5,
2.5,
4.0
]
},
"Palmera areca":{
"sci":"Dypsis lutescens",
"wiki":"Dypsis lutescens",
"dry":[
2.5,
4.0,
6.0
]
},
"Pascua (flor de Pascua)":{
"sci":"Euphorbia pulcherrima",
"wiki":"Euphorbia pulcherrima",
"dry":[
1.5,
2.5,
4.0
]
},
"Pensamiento":{
"sci":"Viola × wittrockiana",
"wiki":"Viola × wittrockiana",
"dry":[
3.0,
4.5,
6.5
]
},
"Peperomia":{
"sci":"Peperomia",
"wiki":"Peperomia",
"dry":[
1.5,
2.5,
4.0
]
},
"Perejil":{
"sci":"Petroselinum crispum",
"wiki":"Petroselinum crispum",
"dry":[
3.0,
4.5,
6.5
]
},
"Petunia":{
"sci":"Petunia × hybrida",
"wiki":"Petunia × hybrida",
"dry":[
3.0,
5.0,
7.5
]
},
"Pilea (planta china del dinero)":{
"sci":"Pilea peperomioides",
"wiki":"Pilea peperomioides",
"dry":[
1.5,
2.5,
4.0
]
},
"Potus":{
"sci":"Epipremnum aureum",
"wiki":"Epipremnum aureum",
"dry":[
1.5,
2.5,
4.0
]
},
"Romero":{
"sci":"Salvia rosmarinus",
"wiki":"Salvia rosmarinus",
"dry":[
1.0,
2.0,
3.0
]
},
"Rosa":{
"sci":"Rosa",
"wiki":"Rosa",
"dry":[
3.0,
5.0,
7.5
]
},
"Schefflera":{
"sci":"Schefflera",
"wiki":"Schefflera",
"dry":[
1.5,
2.5,
4.0
]
},
"Sedum":{
"sci":"Sedum",
"wiki":"Sedum",
"dry":[
1.0,
2.0,
3.0
]
},
"Spatifilo (cala de interior)":{
"sci":"Spathiphyllum",
"wiki":"Spathiphyllum",
"dry":[
2.5,
4.0,
6.0
]
},
"Syngonium":{
"sci":"Syngonium podophyllum",
"wiki":"Syngonium podophyllum",
"dry":[
1.5,
2.5,
4.0
]
},
"Tomate":{
"sci":"Solanum lycopersicum",
"wiki":"Solanum lycopersicum",
"dry":[
3.0,
5.0,
7.5
]
},
"Tomillo":{
"sci":"Thymus vulgaris",
"wiki":"Thymus vulgaris",
"dry":[
1.0,
2.0,
3.0
]
},
"Tradescantia (misionera)":{
"sci":"Tradescantia",
"wiki":"Tradescantia",
"dry":[
1.5,
2.5,
4.0
]
},
"Violeta africana":{
"sci":"Saintpaulia",
"wiki":"Saintpaulia",
"dry":[
2.5,
4.0,
6.0
]
},
"Yuca":{
"sci":"Yucca",
"wiki":"Yucca",
"dry":[
1.0,
2.0,
3.0
]
},
"Zamioculca (ZZ)":{
"sci":"Zamioculcas zamiifolia",
"wiki":"Zamioculcas zamiifolia",
"dry":[
1.0,
1.5,
2.5
]
},
"Aeonium":{
"sci":"Aeonium",
"wiki":"Aeonium",
"dry":[
1.0,
2.0,
3.0
]
},
"Aralia (Polyscias)":{
"sci":"Polyscias fruticosa",
"wiki":"Polyscias fruticosa",
"dry":[
1.5,
2.5,
4.0
]
},
"Planta cebra (Aphelandra)":{
"sci":"Aphelandra squarrosa",
"wiki":"Aphelandra squarrosa",
"dry":[
2.5,
4.0,
6.0
]
},
"Ctenanthe":{
"sci":"Ctenanthe",
"wiki":"Ctenanthe",
"dry":[
2.5,
4.0,
6.0
]
},
"Palmera de salón (Chamaedorea)":{
"sci":"Chamaedorea elegans",
"wiki":"Chamaedorea elegans",
"dry":[
1.5,
2.5,
4.0
]
},
"Oreja de elefante (Colocasia)":{
"sci":"Colocasia esculenta",
"wiki":"Colocasia esculenta",
"dry":[
2.5,
4.0,
6.0
]
},
"Cissus (hiedra de uva)":{
"sci":"Cissus rhombifolia",
"wiki":"Cissus rhombifolia",
"dry":[
1.5,
2.5,
4.0
]
},
"Paragüitas (Cyperus)":{
"sci":"Cyperus involucratus",
"wiki":"Cyperus involucratus",
"dry":[
2.5,
4.0,
6.0
]
},
"Lithops (piedras vivas)":{
"sci":"Lithops",
"wiki":"Lithops",
"dry":[
1.0,
2.0,
3.0
]
},
"Euphorbia trigona (cactus candelabro)":{
"sci":"Euphorbia trigona",
"wiki":"Euphorbia trigona",
"dry":[
1.0,
2.0,
3.0
]
},
"Cuerno de alce (Platycerium)":{
"sci":"Platycerium bifurcatum",
"wiki":"Platycerium bifurcatum",
"dry":[
1.5,
2.5,
4.0
]
},
"Lirio (Lilium)":{
"sci":"Lilium",
"wiki":"Lilium",
"dry":[
3.0,
4.5,
6.5
]
},
"Tulipán":{
"sci":"Tulipa",
"wiki":"Tulipa",
"dry":[
1.5,
3.0,
4.5
]
},
"Narciso":{
"sci":"Narcissus",
"wiki":"Narcissus",
"dry":[
2.0,
3.0,
5.0
]
},
"Jacinto":{
"sci":"Hyacinthus orientalis",
"wiki":"Hyacinthus orientalis",
"dry":[
2.5,
4.0,
6.0
]
},
"Amarilis (Hippeastrum)":{
"sci":"Hippeastrum",
"wiki":"Hippeastrum",
"dry":[
1.5,
2.5,
4.0
]
},
"Crisantemo":{
"sci":"Chrysanthemum",
"wiki":"Chrysanthemum",
"dry":[
3.0,
5.0,
7.5
]
},
"Camelia":{
"sci":"Camellia japonica",
"wiki":"Camellia japonica",
"dry":[
3.0,
4.5,
6.5
]
},
"Fucsia":{
"sci":"Fuchsia",
"wiki":"Fuchsia",
"dry":[
3.0,
4.5,
6.5
]
},
"Dipladenia (Mandevilla)":{
"sci":"Mandevilla",
"wiki":"Mandevilla",
"dry":[
2.0,
3.0,
5.0
]
},
"Primula":{
"sci":"Primula",
"wiki":"Primula",
"dry":[
3.0,
4.5,
6.5
]
},
"Verbena":{
"sci":"Verbena",
"wiki":"Verbena",
"dry":[
2.0,
3.0,
5.0
]
},
"Caléndula":{
"sci":"Calendula officinalis",
"wiki":"Calendula officinalis",
"dry":[
2.0,
3.0,
5.0
]
},
"Capuchina":{
"sci":"Tropaeolum majus",
"wiki":"Tropaeolum majus",
"dry":[
2.0,
3.0,
5.0
]
},
"Girasol":{
"sci":"Helianthus annuus",
"wiki":"Helianthus annuus",
"dry":[
2.0,
3.0,
5.0
]
},
"Salvia":{
"sci":"Salvia officinalis",
"wiki":"Salvia officinalis",
"dry":[
1.0,
2.0,
3.0
]
},
"Melisa (toronjil)":{
"sci":"Melissa officinalis",
"wiki":"Melissa officinalis",
"dry":[
3.0,
4.5,
6.5
]
},
"Cedrón (hierba luisa)":{
"sci":"Aloysia citrodora",
"wiki":"Aloysia citrodora",
"dry":[
2.0,
3.0,
5.0
]
},
"Ají (Capsicum)":{
"sci":"Capsicum annuum",
"wiki":"Capsicum annuum",
"dry":[
2.0,
3.0,
5.0
]
},
"Gazania":{
"sci":"Gazania",
"wiki":"Gazania",
"dry":[
1.0,
2.0,
3.0
]
},
"Agapanto":{
"sci":"Agapanthus",
"wiki":"Agapanthus",
"dry":[
2.0,
3.0,
5.0
]
},
"Astromelia (Alstroemeria)":{
"sci":"Alstroemeria",
"wiki":"Alstroemeria",
"dry":[
3.0,
4.5,
6.5
]
},
"Copihue (Lapageria rosea)":{
"sci":"Lapageria rosea",
"wiki":"Lapageria rosea",
"dry":[
3.0,
4.5,
6.5
]
},
"Dalia":{
"sci":"Dahlia",
"wiki":"Dahlia",
"dry":[
3.0,
5.0,
7.5
]
},
"Peonía":{
"sci":"Paeonia",
"wiki":"Paeonia",
"dry":[
1.5,
3.0,
4.5
]
},
"Gladiolo":{
"sci":"Gladiolus",
"wiki":"Gladiolus",
"dry":[
2.0,
3.0,
5.0
]
},
"Fresia":{
"sci":"Freesia",
"wiki":"Freesia",
"dry":[
2.0,
3.0,
5.0
]
},
"Iris (lirio)":{
"sci":"Iris",
"wiki":"Iris",
"dry":[
2.0,
3.0,
5.0
]
},
"Cosmos":{
"sci":"Cosmos bipinnatus",
"wiki":"Cosmos bipinnatus",
"dry":[
2.0,
3.0,
5.0
]
},
"Zinnia":{
"sci":"Zinnia elegans",
"wiki":"Zinnia elegans",
"dry":[
2.0,
3.0,
5.0
]
},
"Copete (Tagetes)":{
"sci":"Tagetes",
"wiki":"Tagetes",
"dry":[
2.0,
3.0,
5.0
]
},
"Lantana":{
"sci":"Lantana camara",
"wiki":"Lantana camara",
"dry":[
2.0,
3.0,
5.0
]
},
"Alisum (Lobularia)":{
"sci":"Lobularia maritima",
"wiki":"Lobularia maritima",
"dry":[
2.0,
3.0,
5.0
]
},
"Lirio de un día (Hemerocallis)":{
"sci":"Hemerocallis",
"wiki":"Hemerocallis",
"dry":[
2.0,
3.0,
5.0
]
},
"Laurel de flor (Nerium)":{
"sci":"Nerium oleander",
"wiki":"Nerium oleander",
"dry":[
2.0,
3.0,
5.0
]
},
"Boj (Buxus)":{
"sci":"Buxus sempervirens",
"wiki":"Buxus sempervirens",
"dry":[
1.5,
3.0,
4.5
]
},
"Vinca":{
"sci":"Vinca minor",
"wiki":"Vinca minor",
"dry":[
1.5,
3.0,
4.5
]
},
"Doca (Carpobrotus)":{
"sci":"Carpobrotus",
"wiki":"Carpobrotus",
"dry":[
1.0,
2.0,
3.0
]
},
"Siempreviva (Sempervivum)":{
"sci":"Sempervivum",
"wiki":"Sempervivum",
"dry":[
1.0,
2.0,
3.0
]
},
"Rhipsalis (cactus colgante)":{
"sci":"Rhipsalis",
"wiki":"Rhipsalis",
"dry":[
1.5,
2.5,
4.0
]
},
"Gasteria":{
"sci":"Gasteria",
"wiki":"Gasteria",
"dry":[
1.0,
1.5,
2.5
]
},
"Graptopetalum (planta fantasma)":{
"sci":"Graptopetalum paraguayense",
"wiki":"Graptopetalum paraguayense",
"dry":[
1.0,
2.0,
3.0
]
},
"Cordilina (Cordyline)":{
"sci":"Cordyline",
"wiki":"Cordyline",
"dry":[
1.5,
2.5,
4.0
]
},
"Caladio (Caladium)":{
"sci":"Caladium",
"wiki":"Caladium",
"dry":[
2.5,
4.0,
6.0
]
},
"Ave del paraíso (Strelitzia)":{
"sci":"Strelitzia reginae",
"wiki":"Strelitzia reginae",
"dry":[
1.5,
2.5,
4.0
]
},
"Scindapsus (potus plateado)":{
"sci":"Scindapsus pictus",
"wiki":"Scindapsus pictus",
"dry":[
1.5,
2.5,
4.0
]
},
"Rhaphidophora (monstera enana)":{
"sci":"Rhaphidophora tetrasperma",
"wiki":"Rhaphidophora tetrasperma",
"dry":[
1.5,
2.5,
4.0
]
},
"Trébol morado (Oxalis)":{
"sci":"Oxalis triangularis",
"wiki":"Oxalis triangularis",
"dry":[
1.5,
2.5,
4.0
]
},
"Lágrimas de bebé (Soleirolia)":{
"sci":"Soleirolia soleirolii",
"wiki":"Soleirolia soleirolii",
"dry":[
2.5,
4.0,
6.0
]
},
"Cica (Cycas)":{
"sci":"Cycas revoluta",
"wiki":"Cycas revoluta",
"dry":[
2.0,
3.0,
5.0
]
},
"Palmera de dama (Rhapis)":{
"sci":"Rhapis excelsa",
"wiki":"Rhapis excelsa",
"dry":[
1.5,
2.5,
4.0
]
},
"Helecho plumoso (Asparagus)":{
"sci":"Asparagus setaceus",
"wiki":"Asparagus setaceus",
"dry":[
1.5,
2.5,
4.0
]
},
"Manzanilla":{
"sci":"Matricaria chamomilla",
"wiki":"Matricaria chamomilla",
"dry":[
2.0,
3.0,
5.0
]
},
"Eneldo":{
"sci":"Anethum graveolens",
"wiki":"Anethum graveolens",
"dry":[
2.0,
3.0,
5.0
]
},
"Acelga":{
"sci":"Beta vulgaris",
"wiki":"Beta vulgaris",
"dry":[
3.0,
4.5,
6.5
]
},
"Arándano (Vaccinium)":{
"sci":"Vaccinium",
"wiki":"Vaccinium",
"dry":[
3.0,
5.0,
7.5
]
},
"Naranjo (maceta)":{
"sci":"Citrus × sinensis",
"wiki":"Citrus × sinensis",
"dry":[
2.0,
3.0,
5.0
]
},
"Zapallo italiano (Cucurbita)":{
"sci":"Cucurbita pepo",
"wiki":"Cucurbita pepo",
"dry":[
3.0,
5.0,
7.5
]
},
"Ranúnculo":{
"sci":"Ranunculus asiaticus",
"wiki":"Ranunculus asiaticus",
"dry":[
3.0,
4.5,
6.5
]
},
"Notro (Embothrium)":{
"sci":"Embothrium coccineum",
"wiki":"Embothrium coccineum",
"dry":[
3.0,
4.5,
6.5
]
},
"Orquídea Cymbidium":{
"sci":"Cymbidium",
"wiki":"Cymbidium",
"dry":[
1.5,
2.5,
4.0
]
},
"Orquídea Dendrobium":{
"sci":"Dendrobium",
"wiki":"Dendrobium",
"dry":[
1.5,
2.5,
4.0
]
},
"Corona de espinas (Euphorbia milii)":{
"sci":"Euphorbia milii",
"wiki":"Euphorbia milii",
"dry":[
1.0,
2.0,
3.0
]
},
"Rosa del desierto (Adenium)":{
"sci":"Adenium obesum",
"wiki":"Adenium obesum",
"dry":[
1.0,
1.5,
2.5
]
},
"Flor estrella (Stapelia)":{
"sci":"Stapelia",
"wiki":"Stapelia",
"dry":[
1.0,
1.5,
2.5
]
},
"Rocío (Aptenia)":{
"sci":"Aptenia cordifolia",
"wiki":"Aptenia cordifolia",
"dry":[
1.0,
2.0,
3.0
]
},
"Coleus":{
"sci":"Plectranthus scutellarioides",
"wiki":"Plectranthus scutellarioides",
"dry":[
3.0,
4.5,
6.5
]
},
"Hiedra de ficus (Ficus pumila)":{
"sci":"Ficus pumila",
"wiki":"Ficus pumila",
"dry":[
2.0,
3.0,
5.0
]
},
"Estrella de tierra (Cryptanthus)":{
"sci":"Cryptanthus",
"wiki":"Cryptanthus",
"dry":[
1.5,
2.5,
4.0
]
},
"Planta terciopelo (Gynura)":{
"sci":"Gynura aurantiaca",
"wiki":"Gynura aurantiaca",
"dry":[
2.0,
3.0,
5.0
]
},
"Fatsia":{
"sci":"Fatsia japonica",
"wiki":"Fatsia japonica",
"dry":[
1.5,
2.5,
4.0
]
},
"Sensitiva (Mimosa pudica)":{
"sci":"Mimosa pudica",
"wiki":"Mimosa pudica",
"dry":[
2.5,
4.0,
6.0
]
},
"Orejas de oso (Cotyledon)":{
"sci":"Cotyledon tomentosa",
"wiki":"Cotyledon tomentosa",
"dry":[
1.0,
1.5,
2.5
]
},
"Conejito (Antirrhinum)":{
"sci":"Antirrhinum majus",
"wiki":"Antirrhinum majus",
"dry":[
2.0,
3.0,
5.0
]
},
"Equinácea (Echinacea)":{
"sci":"Echinacea purpurea",
"wiki":"Echinacea purpurea",
"dry":[
1.5,
3.0,
4.5
]
},
"Rudbeckia":{
"sci":"Rudbeckia hirta",
"wiki":"Rudbeckia hirta",
"dry":[
2.0,
3.0,
5.0
]
},
"Lupino (Lupinus)":{
"sci":"Lupinus",
"wiki":"Lupinus",
"dry":[
1.5,
3.0,
4.5
]
},
"Amapola (Papaver)":{
"sci":"Papaver",
"wiki":"Papaver",
"dry":[
2.0,
3.0,
5.0
]
},
"Dedal de oro (Eschscholzia)":{
"sci":"Eschscholzia californica",
"wiki":"Eschscholzia californica",
"dry":[
1.0,
2.0,
3.0
]
},
"Alhelí (Matthiola)":{
"sci":"Matthiola incana",
"wiki":"Matthiola incana",
"dry":[
2.0,
3.0,
5.0
]
},
"Nomeolvides (Myosotis)":{
"sci":"Myosotis",
"wiki":"Myosotis",
"dry":[
3.0,
4.5,
6.5
]
},
"Muscari":{
"sci":"Muscari",
"wiki":"Muscari",
"dry":[
1.5,
3.0,
4.5
]
},
"Hosta":{
"sci":"Hosta",
"wiki":"Hosta",
"dry":[
3.0,
4.5,
6.5
]
},
"Digital (Digitalis)":{
"sci":"Digitalis purpurea",
"wiki":"Digitalis purpurea",
"dry":[
2.5,
4.0,
6.0
]
},
"Campanilla (Ipomoea)":{
"sci":"Ipomoea",
"wiki":"Ipomoea",
"dry":[
3.0,
5.0,
7.5
]
},
"Anémona (Anemone)":{
"sci":"Anemone coronaria",
"wiki":"Anemone coronaria",
"dry":[
2.5,
4.0,
6.0
]
},
"Calceolaria":{
"sci":"Calceolaria",
"wiki":"Calceolaria",
"dry":[
3.0,
4.5,
6.5
]
},
"Maqui (Aristotelia)":{
"sci":"Aristotelia chilensis",
"wiki":"Aristotelia chilensis",
"dry":[
2.5,
4.0,
6.0
]
},
"Murta (Ugni)":{
"sci":"Ugni molinae",
"wiki":"Ugni molinae",
"dry":[
2.5,
4.0,
6.0
]
},
"Arrayán (Luma)":{
"sci":"Luma apiculata",
"wiki":"Luma apiculata",
"dry":[
3.0,
4.5,
6.5
]
},
"Boldo (Peumus)":{
"sci":"Peumus boldus",
"wiki":"Peumus boldus",
"dry":[
1.5,
3.0,
4.5
]
},
"Araucaria (pehuén)":{
"sci":"Araucaria araucana",
"wiki":"Araucaria araucana",
"dry":[
1.5,
3.0,
4.5
]
},
"Calafate (Berberis)":{
"sci":"Berberis microphylla",
"wiki":"Berberis microphylla",
"dry":[
1.5,
3.0,
4.5
]
},
"Ñipa (Escallonia)":{
"sci":"Escallonia rubra",
"wiki":"Escallonia rubra",
"dry":[
1.5,
3.0,
4.5
]
},
"Nalca (Gunnera)":{
"sci":"Gunnera tinctoria",
"wiki":"Gunnera tinctoria",
"dry":[
3.0,
5.0,
7.5
]
},
"Glicina (Wisteria)":{
"sci":"Wisteria sinensis",
"wiki":"Wisteria sinensis",
"dry":[
2.0,
3.0,
5.0
]
},
"Clemátide (Clematis)":{
"sci":"Clematis",
"wiki":"Clematis",
"dry":[
2.5,
4.0,
6.0
]
},
"Pasionaria (Passiflora)":{
"sci":"Passiflora",
"wiki":"Passiflora",
"dry":[
2.5,
4.0,
6.0
]
},
"Madreselva (Lonicera)":{
"sci":"Lonicera",
"wiki":"Lonicera",
"dry":[
2.5,
4.0,
6.0
]
},
"Jazmín estrella (Trachelospermum)":{
"sci":"Trachelospermum jasminoides",
"wiki":"Trachelospermum jasminoides",
"dry":[
2.0,
3.0,
5.0
]
},
"Lila (Syringa)":{
"sci":"Syringa vulgaris",
"wiki":"Syringa vulgaris",
"dry":[
1.5,
3.0,
4.5
]
},
"Magnolio (Magnolia)":{
"sci":"Magnolia",
"wiki":"Magnolia",
"dry":[
2.5,
4.0,
6.0
]
},
"Celestina (Plumbago)":{
"sci":"Plumbago auriculata",
"wiki":"Plumbago auriculata",
"dry":[
2.0,
3.0,
5.0
]
},
"Espinaca (Spinacia)":{
"sci":"Spinacia oleracea",
"wiki":"Spinacia oleracea",
"dry":[
3.0,
4.5,
6.5
]
},
"Zanahoria (Daucus)":{
"sci":"Daucus carota",
"wiki":"Daucus carota",
"dry":[
2.5,
4.0,
6.0
]
},
"Rábano (Raphanus)":{
"sci":"Raphanus sativus",
"wiki":"Raphanus sativus",
"dry":[
3.0,
4.5,
6.5
]
},
"Pepino (Cucumis)":{
"sci":"Cucumis sativus",
"wiki":"Cucumis sativus",
"dry":[
3.0,
5.0,
7.5
]
},
"Frambueso (Rubus)":{
"sci":"Rubus idaeus",
"wiki":"Rubus idaeus",
"dry":[
2.5,
4.0,
6.0
]
},
"Hinojo (Foeniculum)":{
"sci":"Foeniculum vulgare",
"wiki":"Foeniculum vulgare",
"dry":[
2.0,
3.0,
5.0
]
},
"Borraja (Borago)":{
"sci":"Borago officinalis",
"wiki":"Borago officinalis",
"dry":[
2.0,
3.0,
5.0
]
},
"Collar de corazones (Ceropegia)":{
"sci":"Ceropegia woodii",
"wiki":"Ceropegia woodii",
"dry":[
1.0,
1.5,
2.5
]
},
"Helecho nido de ave (Asplenium)":{
"sci":"Asplenium nidus",
"wiki":"Asplenium nidus",
"dry":[
2.0,
3.0,
5.0
]
},
"Stromanthe":{
"sci":"Stromanthe sanguinea",
"wiki":"Stromanthe",
"dry":[
2.5,
4.0,
6.0
]
},
"Árbol de la abundancia (Portulacaria)":{
"sci":"Portulacaria afra",
"wiki":"Portulacaria afra",
"dry":[
1.0,
1.5,
2.5
]
},
"Tuna (Opuntia ficus-indica)":{
"sci":"Opuntia ficus-indica",
"wiki":"Opuntia ficus-indica",
"dry":[
1.0,
2.0,
3.0
]
},
"Bambú de la suerte (Dracaena sanderiana)":{
"sci":"Dracaena sanderiana",
"wiki":"Dracaena sanderiana",
"dry":[
2.5,
4.0,
6.0
]
},
"Ficus Audrey (Ficus benghalensis)":{
"sci":"Ficus benghalensis",
"wiki":"Ficus benghalensis",
"dry":[
1.5,
2.5,
4.0
]
},
"Ficus ginseng (Ficus microcarpa)":{
"sci":"Ficus microcarpa",
"wiki":"Ficus microcarpa",
"dry":[
1.5,
2.5,
4.0
]
},
"Orquídea joya (Ludisia)":{
"sci":"Ludisia discolor",
"wiki":"Ludisia",
"dry":[
2.0,
3.0,
5.0
]
},
"Orquídea Oncidium":{
"sci":"Oncidium",
"wiki":"Oncidium",
"dry":[
1.5,
2.5,
4.0
]
},
"Orquídea Cattleya":{
"sci":"Cattleya",
"wiki":"Cattleya",
"dry":[
1.5,
2.5,
4.0
]
},
"Orquídea Vanda":{
"sci":"Vanda",
"wiki":"Vanda",
"dry":[
3.0,
4.5,
6.5
]
},
"Zapatito de Venus (Paphiopedilum)":{
"sci":"Paphiopedilum",
"wiki":"Paphiopedilum",
"dry":[
2.0,
3.0,
5.0
]
},
"Planta salpicada (Hypoestes)":{
"sci":"Hypoestes phyllostachya",
"wiki":"Hypoestes phyllostachya",
"dry":[
2.5,
4.0,
6.0
]
},
"Selaginella":{
"sci":"Selaginella",
"wiki":"Selaginella",
"dry":[
2.5,
4.0,
6.0
]
},
"Gloxinia (Sinningia)":{
"sci":"Sinningia speciosa",
"wiki":"Sinningia speciosa",
"dry":[
2.5,
4.0,
6.0
]
},
"Episcia":{
"sci":"Episcia cupreata",
"wiki":"Episcia cupreata",
"dry":[
2.5,
4.0,
6.0
]
},
"Pez dorado (Nematanthus)":{
"sci":"Nematanthus",
"wiki":"Nematanthus",
"dry":[
1.5,
2.5,
4.0
]
},
"Planta lápiz labial (Aeschynanthus)":{
"sci":"Aeschynanthus",
"wiki":"Aeschynanthus",
"dry":[
1.5,
2.5,
4.0
]
},
"Planta sangre (Iresine)":{
"sci":"Iresine herbstii",
"wiki":"Iresine herbstii",
"dry":[
2.5,
4.0,
6.0
]
},
"Dischidia":{
"sci":"Dischidia nummularia",
"wiki":"Dischidia nummularia",
"dry":[
1.5,
2.5,
4.0
]
},
"Dedos azules (Curio repens)":{
"sci":"Curio repens",
"wiki":"Curio repens",
"dry":[
1.0,
1.5,
2.5
]
},
"Mandíbula de tigre (Faucaria)":{
"sci":"Faucaria tigrina",
"wiki":"Faucaria tigrina",
"dry":[
1.0,
2.0,
3.0
]
},
"Árbol de lápices (Euphorbia tirucalli)":{
"sci":"Euphorbia tirucalli",
"wiki":"Euphorbia tirucalli",
"dry":[
1.0,
2.0,
3.0
]
},
"Palma majestuosa (Ravenea)":{
"sci":"Ravenea rivularis",
"wiki":"Ravenea rivularis",
"dry":[
2.5,
4.0,
6.0
]
},
"Palmera enana (Phoenix roebelenii)":{
"sci":"Phoenix roebelenii",
"wiki":"Phoenix roebelenii",
"dry":[
1.5,
2.5,
4.0
]
},
"Palmera canaria (Phoenix canariensis)":{
"sci":"Phoenix canariensis",
"wiki":"Phoenix canariensis",
"dry":[
2.0,
3.0,
5.0
]
},
"Washingtonia":{
"sci":"Washingtonia",
"wiki":"Washingtonia",
"dry":[
2.0,
3.0,
5.0
]
},
"Palmera excelsa (Trachycarpus)":{
"sci":"Trachycarpus fortunei",
"wiki":"Trachycarpus fortunei",
"dry":[
1.5,
3.0,
4.5
]
},
"Palma chilena (Jubaea)":{
"sci":"Jubaea chilensis",
"wiki":"Jubaea",
"dry":[
1.5,
3.0,
4.5
]
},
"Platanero ornamental (Musa)":{
"sci":"Musa",
"wiki":"Musa (plant)",
"dry":[
3.0,
5.0,
7.5
]
},
"Rayito de sol (Lampranthus)":{
"sci":"Lampranthus",
"wiki":"Lampranthus",
"dry":[
1.0,
2.0,
3.0
]
},
"Flor de seda (Portulaca)":{
"sci":"Portulaca grandiflora",
"wiki":"Portulaca grandiflora",
"dry":[
1.0,
2.0,
3.0
]
},
"Farolito chino (Abutilon)":{
"sci":"Abutilon",
"wiki":"Abutilon",
"dry":[
2.0,
3.0,
5.0
]
},
"Lobelia":{
"sci":"Lobelia erinus",
"wiki":"Lobelia erinus",
"dry":[
3.0,
4.5,
6.5
]
},
"Torenia":{
"sci":"Torenia fournieri",
"wiki":"Torenia fournieri",
"dry":[
3.0,
4.5,
6.5
]
},
"Cresta de gallo (Celosia)":{
"sci":"Celosia argentea",
"wiki":"Celosia argentea",
"dry":[
2.0,
3.0,
5.0
]
},
"Agérato (Ageratum)":{
"sci":"Ageratum houstonianum",
"wiki":"Ageratum houstonianum",
"dry":[
3.0,
4.5,
6.5
]
},
"Scaevola":{
"sci":"Scaevola aemula",
"wiki":"Scaevola aemula",
"dry":[
2.0,
3.0,
5.0
]
},
"Millón de campanas (Calibrachoa)":{
"sci":"Calibrachoa",
"wiki":"Calibrachoa",
"dry":[
3.0,
5.0,
7.5
]
},
"Nemesia":{
"sci":"Nemesia",
"wiki":"Nemesia (plant)",
"dry":[
3.0,
4.5,
6.5
]
},
"Aguileña (Aquilegia)":{
"sci":"Aquilegia",
"wiki":"Aquilegia",
"dry":[
2.0,
3.0,
5.0
]
},
"Espuela de caballero (Delphinium)":{
"sci":"Delphinium",
"wiki":"Delphinium",
"dry":[
3.0,
4.5,
6.5
]
},
"Clarín (Lathyrus odoratus)":{
"sci":"Lathyrus odoratus",
"wiki":"Lathyrus odoratus",
"dry":[
3.0,
4.5,
6.5
]
},
"Velo de novia (Gypsophila)":{
"sci":"Gypsophila paniculata",
"wiki":"Gypsophila paniculata",
"dry":[
2.0,
3.0,
5.0
]
},
"Milenrama (Achillea)":{
"sci":"Achillea millefolium",
"wiki":"Achillea millefolium",
"dry":[
1.0,
2.0,
3.0
]
},
"Penstemon":{
"sci":"Penstemon",
"wiki":"Penstemon",
"dry":[
2.0,
3.0,
5.0
]
},
"Tritoma (Kniphofia)":{
"sci":"Kniphofia",
"wiki":"Kniphofia",
"dry":[
2.0,
3.0,
5.0
]
},
"Achira (Canna)":{
"sci":"Canna indica",
"wiki":"Canna indica",
"dry":[
3.0,
5.0,
7.5
]
},
"Crocosmia":{
"sci":"Crocosmia",
"wiki":"Crocosmia",
"dry":[
2.0,
3.0,
5.0
]
},
"Azafrán ornamental (Crocus)":{
"sci":"Crocus",
"wiki":"Crocus",
"dry":[
2.0,
3.0,
5.0
]
},
"Pitosporo (Pittosporum)":{
"sci":"Pittosporum tobira",
"wiki":"Pittosporum tobira",
"dry":[
1.5,
3.0,
4.5
]
},
"Photinia":{
"sci":"Photinia",
"wiki":"Photinia",
"dry":[
1.5,
3.0,
4.5
]
},
"Ligustrina (Ligustrum)":{
"sci":"Ligustrum",
"wiki":"Ligustrum",
"dry":[
1.5,
3.0,
4.5
]
},
"Tuya (Thuja)":{
"sci":"Thuja occidentalis",
"wiki":"Thuja occidentalis",
"dry":[
2.0,
3.0,
5.0
]
},
"Enebro (Juniperus)":{
"sci":"Juniperus",
"wiki":"Juniperus",
"dry":[
1.0,
2.0,
3.0
]
},
"Arce japonés (Acer palmatum)":{
"sci":"Acer palmatum",
"wiki":"Acer palmatum",
"dry":[
2.5,
4.0,
6.0
]
},
"Spiraea":{
"sci":"Spiraea",
"wiki":"Spiraea",
"dry":[
2.0,
3.0,
5.0
]
},
"Limpiatubos (Callistemon)":{
"sci":"Callistemon citrinus",
"wiki":"Melaleuca citrina",
"dry":[
1.5,
3.0,
4.5
]
},
"Grevillea":{
"sci":"Grevillea",
"wiki":"Grevillea",
"dry":[
1.0,
2.0,
3.0
]
},
"Protea":{
"sci":"Protea cynaroides",
"wiki":"Protea cynaroides",
"dry":[
1.0,
2.0,
3.0
]
},
"Formio (Phormium)":{
"sci":"Phormium tenax",
"wiki":"Phormium tenax",
"dry":[
2.0,
3.0,
5.0
]
},
"Festuca azul (Festuca glauca)":{
"sci":"Festuca glauca",
"wiki":"Festuca glauca",
"dry":[
1.0,
2.0,
3.0
]
},
"Santolina":{
"sci":"Santolina chamaecyparissus",
"wiki":"Santolina chamaecyparissus",
"dry":[
1.0,
2.0,
3.0
]
},
"Gaillardia":{
"sci":"Gaillardia",
"wiki":"Gaillardia",
"dry":[
1.0,
2.0,
3.0
]
},
"Coreopsis":{
"sci":"Coreopsis",
"wiki":"Coreopsis",
"dry":[
2.0,
3.0,
5.0
]
},
"Falso jazmín (Solanum laxum)":{
"sci":"Solanum laxum",
"wiki":"Solanum laxum",
"dry":[
2.0,
3.0,
5.0
]
},
"Trompeta (Campsis)":{
"sci":"Campsis radicans",
"wiki":"Campsis radicans",
"dry":[
2.0,
3.0,
5.0
]
},
"Ojo de poeta (Thunbergia)":{
"sci":"Thunbergia alata",
"wiki":"Thunbergia alata",
"dry":[
3.0,
4.5,
6.5
]
},
"Parra virgen (Parthenocissus)":{
"sci":"Parthenocissus",
"wiki":"Parthenocissus",
"dry":[
2.0,
3.0,
5.0
]
},
"Ajo":{
"sci":"Allium sativum",
"wiki":"Allium sativum",
"dry":[
2.0,
3.0,
5.0
]
},
"Cebolla":{
"sci":"Allium cepa",
"wiki":"Allium cepa",
"dry":[
2.0,
3.0,
5.0
]
},
"Apio":{
"sci":"Apium graveolens",
"wiki":"Apium graveolens",
"dry":[
3.0,
4.5,
6.5
]
},
"Brócoli (Brassica oleracea)":{
"sci":"Brassica oleracea",
"wiki":"Broccoli",
"dry":[
3.0,
4.5,
6.5
]
},
"Rúcula":{
"sci":"Eruca vesicaria",
"wiki":"Eruca vesicaria",
"dry":[
3.0,
4.5,
6.5
]
},
"Poroto verde":{
"sci":"Phaseolus vulgaris",
"wiki":"Phaseolus vulgaris",
"dry":[
3.0,
4.5,
6.5
]
},
"Arveja":{
"sci":"Pisum sativum",
"wiki":"Pisum sativum",
"dry":[
3.0,
4.5,
6.5
]
},
"Haba":{
"sci":"Vicia faba",
"wiki":"Vicia faba",
"dry":[
2.0,
3.0,
5.0
]
},
"Choclo (maíz)":{
"sci":"Zea mays",
"wiki":"Zea mays",
"dry":[
3.0,
5.0,
7.5
]
},
"Berenjena":{
"sci":"Solanum melongena",
"wiki":"Solanum melongena",
"dry":[
3.0,
5.0,
7.5
]
},
"Papa":{
"sci":"Solanum tuberosum",
"wiki":"Solanum tuberosum",
"dry":[
3.0,
4.5,
6.5
]
},
"Melón":{
"sci":"Cucumis melo",
"wiki":"Cucumis melo",
"dry":[
3.0,
5.0,
7.5
]
},
"Sandía":{
"sci":"Citrullus lanatus",
"wiki":"Citrullus lanatus",
"dry":[
3.0,
5.0,
7.5
]
},
"Estragón":{
"sci":"Artemisia dracunculus",
"wiki":"Artemisia dracunculus",
"dry":[
2.0,
3.0,
5.0
]
},
"Stevia":{
"sci":"Stevia rebaudiana",
"wiki":"Stevia rebaudiana",
"dry":[
3.0,
4.5,
6.5
]
},
"Ruda":{
"sci":"Ruta graveolens",
"wiki":"Ruta graveolens",
"dry":[
1.0,
2.0,
3.0
]
},
"Hierba limón (Cymbopogon)":{
"sci":"Cymbopogon citratus",
"wiki":"Cymbopogon citratus",
"dry":[
3.0,
4.5,
6.5
]
},
"Jengibre":{
"sci":"Zingiber officinale",
"wiki":"Zingiber officinale",
"dry":[
2.5,
4.0,
6.0
]
},
"Laurel de cocina (Laurus)":{
"sci":"Laurus nobilis",
"wiki":"Laurus nobilis",
"dry":[
1.5,
3.0,
4.5
]
},
"Palto (aguacate)":{
"sci":"Persea americana",
"wiki":"Persea americana",
"dry":[
2.0,
3.0,
5.0
]
},
"Mandarino (maceta)":{
"sci":"Citrus reticulata",
"wiki":"Citrus reticulata",
"dry":[
2.0,
3.0,
5.0
]
},
"Olivo":{
"sci":"Olea europaea",
"wiki":"Olea europaea",
"dry":[
1.0,
2.0,
3.0
]
},
"Higuera":{
"sci":"Ficus carica",
"wiki":"Ficus carica",
"dry":[
2.0,
3.0,
5.0
]
},
"Granado":{
"sci":"Punica granatum",
"wiki":"Punica granatum",
"dry":[
2.0,
3.0,
5.0
]
},
"Feijoa":{
"sci":"Acca sellowiana",
"wiki":"Acca sellowiana",
"dry":[
2.0,
3.0,
5.0
]
},
"Parra (vid)":{
"sci":"Vitis vinifera",
"wiki":"Vitis vinifera",
"dry":[
2.0,
3.0,
5.0
]
},
"Manzano":{
"sci":"Malus domestica",
"wiki":"Malus domestica",
"dry":[
2.0,
3.0,
5.0
]
},
"Cerezo":{
"sci":"Prunus avium",
"wiki":"Prunus avium",
"dry":[
2.0,
3.0,
5.0
]
},
"Duraznero":{
"sci":"Prunus persica",
"wiki":"Prunus persica",
"dry":[
2.0,
3.0,
5.0
]
},
"Ciruelo":{
"sci":"Prunus domestica",
"wiki":"Prunus domestica",
"dry":[
2.0,
3.0,
5.0
]
},
"Peral":{
"sci":"Pyrus communis",
"wiki":"Pyrus communis",
"dry":[
2.0,
3.0,
5.0
]
},
"Membrillo":{
"sci":"Cydonia oblonga",
"wiki":"Cydonia oblonga",
"dry":[
2.0,
3.0,
5.0
]
},
"Almendro":{
"sci":"Prunus dulcis",
"wiki":"Prunus dulcis",
"dry":[
1.0,
2.0,
3.0
]
},
"Grosellero (Ribes)":{
"sci":"Ribes",
"wiki":"Ribes",
"dry":[
3.0,
4.5,
6.5
]
},
"Chirimoyo":{
"sci":"Annona cherimola",
"wiki":"Annona cherimola",
"dry":[
2.0,
3.0,
5.0
]
},
"Maracuyá":{
"sci":"Passiflora edulis",
"wiki":"Passiflora edulis",
"dry":[
3.0,
4.5,
6.5
]
},
"Quillay":{
"sci":"Quillaja saponaria",
"wiki":"Quillaja saponaria",
"dry":[
1.0,
2.0,
3.0
]
},
"Peumo":{
"sci":"Cryptocarya alba",
"wiki":"Cryptocarya alba",
"dry":[
1.5,
3.0,
4.5
]
},
"Canelo":{
"sci":"Drimys winteri",
"wiki":"Drimys winteri",
"dry":[
3.0,
4.5,
6.5
]
},
"Coigüe (Nothofagus)":{
"sci":"Nothofagus dombeyi",
"wiki":"Nothofagus dombeyi",
"dry":[
2.5,
4.0,
6.0
]
},
"Maitén":{
"sci":"Maytenus boaria",
"wiki":"Maytenus boaria",
"dry":[
2.0,
3.0,
5.0
]
},
"Chilco (Fuchsia magellanica)":{
"sci":"Fuchsia magellanica",
"wiki":"Fuchsia magellanica",
"dry":[
3.0,
4.5,
6.5
]
},
"Ulmo":{
"sci":"Eucryphia cordifolia",
"wiki":"Eucryphia cordifolia",
"dry":[
3.0,
4.5,
6.5
]
},
"Chagual (Puya)":{
"sci":"Puya chilensis",
"wiki":"Puya chilensis",
"dry":[
1.0,
2.0,
3.0
]
},
"Pata de guanaco (Cistanthe)":{
"sci":"Cistanthe grandiflora",
"wiki":"Cistanthe",
"dry":[
1.0,
2.0,
3.0
]
},
"Matico (Buddleja globosa)":{
"sci":"Buddleja globosa",
"wiki":"Buddleja globosa",
"dry":[
2.0,
3.0,
5.0
]
},
"Pimiento (Schinus molle)":{
"sci":"Schinus molle",
"wiki":"Schinus molle",
"dry":[
1.0,
2.0,
3.0
]
},
"Espino (Vachellia caven)":{
"sci":"Vachellia caven",
"wiki":"Vachellia caven",
"dry":[
1.0,
2.0,
3.0
]
}
};
