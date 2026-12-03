import projectData from './project-data';
import {TranslatorFunction} from '../../gui-config';

import popWav from '!arraybuffer-loader!./83a9787d4cb6f3b7632b4ddfebf74367.wav?';
import waterDropWav from '!arraybuffer-loader!./3e18cdc8d21c501d9c5d14576ff0fc86.wav?';
import galaxyPng from '!arraybuffer-loader!./3a9228e03f770ae4ba2e0186888aaccf.png?';
import nebulaPng from '!arraybuffer-loader!./2f97cadd997445c03fc64b2878501aec.png?';
import neonTunnelSvg from '!raw-loader!./05f792032e7b9555e279cb1e09a1582e.svg?';
import redBrickSvg from '!raw-loader!./fbba9dbc7372a1025f8eb3863e382950.svg?';
import plainRedlineSvg from '!raw-loader!./bf171e89c720eb557f39a07714266791.svg?';
import paddleSvg from '!raw-loader!./490b114080ca03ea801aa77bebdc5b06.svg?';
import ballASvg from '!raw-loader!./4593f044d8e61abfdff9a0e78aa574d7.svg?';
import ballB2Svg from '!raw-loader!./46ff4f8c9c9fdca16bfa7894aacbaa93.svg?';
import ballCSvg from '!raw-loader!./75949befa2b76acf4657831c8c557085.svg?';
import ballDSvg from '!raw-loader!./6a2132aedd0e17ee9f234e5620997874.svg?';
import ballESvg from '!raw-loader!./9a59eb1a8c6520d766c853eac4b1aaf2.svg?';


declare function require (path: 'fastestsmallesttextencoderdecoder'): {TextEncoder: typeof TextEncoder};

const SVGS: Record<string, string> = {
    '05f792032e7b9555e279cb1e09a1582e': neonTunnelSvg,
    'fbba9dbc7372a1025f8eb3863e382950': redBrickSvg,
    'bf171e89c720eb557f39a07714266791': plainRedlineSvg,
    '490b114080ca03ea801aa77bebdc5b06': paddleSvg,
    '4593f044d8e61abfdff9a0e78aa574d7': ballASvg,
    '46ff4f8c9c9fdca16bfa7894aacbaa93': ballB2Svg,
    '75949befa2b76acf4657831c8c557085': ballCSvg,
    '6a2132aedd0e17ee9f234e5620997874': ballDSvg,
    '9a59eb1a8c6520d766c853eac4b1aaf2': ballESvg
};

const PNGS: Record<string, ArrayBuffer> = {
    '3a9228e03f770ae4ba2e0186888aaccf': galaxyPng,
    '2f97cadd997445c03fc64b2878501aec': nebulaPng
};

const WAVS: Record<string, ArrayBuffer> = {
    '83a9787d4cb6f3b7632b4ddfebf74367': popWav,
    '3e18cdc8d21c501d9c5d14576ff0fc86': waterDropWav
};

// The project's names are not translated, so the translator is unused. It stays in the signature because
// `buildDefaultProject` is part of the package's exports.
const defaultProject = (_translator?: TranslatorFunction) => {
    let _TextEncoder: typeof TextEncoder;
    if (typeof TextEncoder === 'undefined') {
        _TextEncoder = require('fastestsmallesttextencoderdecoder').TextEncoder;
    } else {
        _TextEncoder = TextEncoder;
    }
    const encoder = new _TextEncoder();

    return [
        {
            // TODO: This is weird - the ids are annotated by scratch-storage to be strigns, but
            //       this one is an int. May have implications on checking with `!` and in conditions,
            //       so leaving it as is for now.
            id: 0,
            assetType: 'Project',
            dataFormat: 'JSON',
            data: JSON.stringify(projectData())
        },
        ...Object.entries(WAVS).map(([id, wav]) => ({
            id,
            assetType: 'Sound',
            dataFormat: 'WAV',
            data: new Uint8Array(wav)
        })),
        ...Object.entries(PNGS).map(([id, png]) => ({
            id,
            assetType: 'ImageBitmap',
            dataFormat: 'PNG',
            data: new Uint8Array(png)
        })),
        ...Object.entries(SVGS).map(([id, svg]) => ({
            id,
            assetType: 'ImageVector',
            dataFormat: 'SVG',
            data: encoder.encode(svg)
        }))
    ];
};

export default defaultProject;
