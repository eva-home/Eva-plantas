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
}
};
