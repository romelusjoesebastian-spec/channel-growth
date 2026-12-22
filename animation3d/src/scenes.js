import {study1,study4,study8} from './sc_house.js';
import {scene2,scene3,scene6,scene7} from './sc_isle2.js';
import {scene5} from './sc_stream2.js';
// sub = motion-blur sub-frames for fast 3D objects (characters are held on twos)
export const SCENES=[
 {start:0,end:2.34,build:study1},
 {start:2.34,end:4.68,sub:3,build:scene2},
 {start:4.68,end:9.90,build:scene3},
 {start:9.90,end:15.12,build:study4},
 {start:15.12,end:18.54,sub:2,build:scene5},
 {start:18.54,end:21.97,sub:2,build:scene6},
 {start:21.97,end:25.21,sub:3,build:scene7},
 {start:25.21,end:28.6,build:study8},
];
