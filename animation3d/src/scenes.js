import {study1,study4,study8} from './sc_study.js';
import {scene2,scene3,scene6,scene7} from './sc_isle.js';
import {scene5} from './sc_stream.js';
export const SCENES=[
 {start:0,end:2.34,in:'none',out:'zoom',build:study1},
 {start:2.34,end:4.68,in:'zoom',out:1.1,build:scene2},
 {start:4.68,end:9.90,in:1.1,out:-1.1,build:scene3},
 {start:9.90,end:15.12,in:-1.1,out:1.1,build:study4},
 {start:15.12,end:18.54,in:1.1,out:1.1,build:scene5},
 {start:18.54,end:21.97,in:1.1,out:-1.1,build:scene6},
 {start:21.97,end:25.21,in:-1.1,out:1.1,build:scene7},
 {start:25.21,end:28.6,in:1.1,out:'none',build:study8},
];
