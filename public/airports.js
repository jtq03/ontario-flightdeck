// The one list of airports, shared by the app and the Worker. Waterloo is home and always first.
// Coordinates, elevations and runways: OurAirports (public domain), snapshot 2026-11-26, closed runways removed.
// strips: [low end, high end, TRUE heading of the low end, length in ft]. Headings are computed from threshold
// coordinates, because the dataset's own CYKF column holds magnetic values. Oshawa 05/23 is the exception: its
// coordinates give 29°, which contradicts the painted number, so the listed 35° is used.
// variation: approximate degrees west, used only by the tests that sanity-check headings against runway numbers.
export const AIRPORTS=[
 {id:'CYKF',iata:'YKF',city:'Waterloo',name:'Region of Waterloo International',lat:43.462,lon:-80.386,elevation:1055,variation:10,art:'barn',strips:[['08','26',65.1,7003],['14','32',128.6,4103]]},
 {id:'CYXU',iata:'YXU',city:'London',name:'London International',lat:43.039,lon:-81.162,elevation:912,variation:9,art:'bowstring',strips:[['09','27',78,6300],['15','33',138.8,8800]]},
 {id:'CYYZ',iata:'YYZ',city:'Toronto',name:'Toronto Pearson',lat:43.679,lon:-79.629,elevation:569,variation:10,art:'skyline',strips:[['05','23',46.4,11120],['06L','24R',46.4,9697],['06R','24L',46.4,9000],['15L','33R',136.6,11050],['15R','33L',136.6,9088]]},
 {id:'CYTZ',iata:'YTZ',city:'Toronto Island',name:'Billy Bishop Toronto City',lat:43.628,lon:-79.396,elevation:252,variation:10,art:'harbour',strips:[['06','24',49.9,2933],['08','26',71.2,3988]]},
 {id:'CYHM',iata:'YHM',city:'Hamilton',name:'John C. Munro Hamilton International',lat:43.171,lon:-79.929,elevation:780,variation:10,art:'steel',strips:[['06','24',48.5,6010],['12','30',107.9,10006]]},
 {id:'CYSN',iata:'YCM',city:'Niagara',name:'Niagara District',lat:43.192,lon:-79.172,elevation:321,variation:10,art:'falls',strips:[['01','19',358,2500],['06','24',52.6,5000],['11','29',95.8,2000]]},
 {id:'CYOO',iata:'YOO',city:'Oshawa',name:'Oshawa Executive',lat:43.923,lon:-78.895,elevation:460,variation:11,art:'lighthouse',strips:[['05','23',35,2654],['12','30',109,4250]]},
 {id:'CYPQ',iata:'YPQ',city:'Peterborough',name:'Peterborough Regional',lat:44.232,lon:-78.362,elevation:628,variation:11,art:'liftlock',strips:[['09','27',75.9,7005],['13','31',116.4,2000]]},
 {id:'CYQA',iata:'YQA',city:'Muskoka',name:'Muskoka',lat:44.975,lon:-79.307,elevation:925,variation:11,art:'pines',strips:[['18','36',169.8,6000]]},
 {id:'CYQG',iata:'YQG',city:'Windsor',name:'Windsor International',lat:42.276,lon:-82.956,elevation:622,variation:8,art:'suspension',strips:[['07','25',61.9,9000],['12','30',115.5,5150]]},
 {id:'CYZR',iata:'YZR',city:'Sarnia',name:'Sarnia Chris Hadfield',lat:42.999,lon:-82.309,elevation:594,variation:8,art:'cantilever',strips:[['06','24',46.8,2989],['15','33',136.8,5100]]},
 {id:'CYGK',iata:'YGK',city:'Kingston',name:'Kingston Norman Rogers',lat:44.225,lon:-76.597,elevation:305,variation:12,art:'dome',strips:[['01','19',356,6001],['07','25',53.3,3933]]},
 {id:'CYOW',iata:'YOW',city:'Ottawa',name:'Ottawa Macdonald-Cartier International',lat:45.322,lon:-75.669,elevation:374,variation:13,art:'parliament',strips:[['04','22',25.3,3300],['07','25',57.4,8000],['14','32',126.4,10000]]},
];
export const HOME='CYKF';
