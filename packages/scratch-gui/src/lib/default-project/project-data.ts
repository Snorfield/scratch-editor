// The Pong Starter project, which the editor opens with.
const projectData = (): object => ({
    targets: [
        {
            isStage: true,
            name: 'Stage',
            variables: {},
            lists: {},
            broadcasts: {},
            blocks: {
                '`8@LNGFl|~S8@Q::Bfw+': {
                    opcode: 'event_whenkeypressed',
                    next: 'h|ZNJ=4$%_OJ_g]/.R?5',
                    parent: null,
                    inputs: {},
                    fields: {
                        KEY_OPTION: [
                            'space',
                            null
                        ]
                    },
                    shadow: false,
                    topLevel: true,
                    x: 153,
                    y: 178
                },
                'h|ZNJ=4$%_OJ_g]/.R?5': {
                    opcode: 'looks_nextbackdrop',
                    next: null,
                    parent: '`8@LNGFl|~S8@Q::Bfw+',
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                ':X^{|oEuIY+j{GBG?y##': {
                    opcode: 'event_whenflagclicked',
                    next: 'pfe9S`rQ6QR0S(ANuy|e',
                    parent: null,
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: true,
                    x: 160,
                    y: 41
                },
                'pfe9S`rQ6QR0S(ANuy|e': {
                    opcode: 'looks_switchbackdropto',
                    next: null,
                    parent: ':X^{|oEuIY+j{GBG?y##',
                    inputs: {
                        BACKDROP: [
                            1,
                            'qt9Qy~8]l6fYdU,gtS:|'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'qt9Qy~8]l6fYdU,gtS:|': {
                    opcode: 'looks_backdrops',
                    next: null,
                    parent: 'pfe9S`rQ6QR0S(ANuy|e',
                    inputs: {},
                    fields: {
                        BACKDROP: [
                            'neon tunnel',
                            null
                        ]
                    },
                    shadow: true,
                    topLevel: false
                }
            },
            comments: {},
            currentCostume: 0,
            costumes: [
                {
                    name: 'neon tunnel',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '05f792032e7b9555e279cb1e09a1582e',
                    md5ext: '05f792032e7b9555e279cb1e09a1582e.svg',
                    rotationCenterX: 240,
                    rotationCenterY: 180
                },
                {
                    name: 'red brick',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: 'fbba9dbc7372a1025f8eb3863e382950',
                    md5ext: 'fbba9dbc7372a1025f8eb3863e382950.svg',
                    rotationCenterX: 240.83992,
                    rotationCenterY: 180
                },
                {
                    name: 'plain redline',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: 'bf171e89c720eb557f39a07714266791',
                    md5ext: 'bf171e89c720eb557f39a07714266791.svg',
                    rotationCenterX: 240,
                    rotationCenterY: 180
                },
                {
                    name: 'Galaxy',
                    bitmapResolution: 2,
                    dataFormat: 'png',
                    assetId: '3a9228e03f770ae4ba2e0186888aaccf',
                    md5ext: '3a9228e03f770ae4ba2e0186888aaccf.png',
                    rotationCenterX: 480,
                    rotationCenterY: 360
                },
                {
                    name: 'Nebula',
                    bitmapResolution: 2,
                    dataFormat: 'png',
                    assetId: '2f97cadd997445c03fc64b2878501aec',
                    md5ext: '2f97cadd997445c03fc64b2878501aec.png',
                    rotationCenterX: 480,
                    rotationCenterY: 360
                }
            ],
            sounds: [
                {
                    name: 'pop',
                    assetId: '83a9787d4cb6f3b7632b4ddfebf74367',
                    dataFormat: 'wav',
                    format: '',
                    rate: 48000,
                    sampleCount: 1123,
                    md5ext: '83a9787d4cb6f3b7632b4ddfebf74367.wav'
                }
            ],
            volume: 100,
            layerOrder: 0,
            tempo: 100,
            videoTransparency: 50,
            videoState: 'off',
            textToSpeechLanguage: null
        },
        {
            isStage: false,
            name: 'Paddle',
            variables: {},
            lists: {},
            broadcasts: {},
            blocks: {
                '{na6ayEhZn;8gwzh@TVb': {
                    opcode: 'event_whenflagclicked',
                    next: 'bYM=2!p=NjV`:H,p,,BO',
                    parent: null,
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: true,
                    x: 51,
                    y: 59
                },
                'bYM=2!p=NjV`:H,p,,BO': {
                    opcode: 'control_forever',
                    next: null,
                    parent: '{na6ayEhZn;8gwzh@TVb',
                    inputs: {
                        SUBSTACK: [
                            2,
                            '(dww|HVQ([TW5f*B]?v;'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '(dww|HVQ([TW5f*B]?v;': {
                    opcode: 'control_if',
                    next: 'fE+W=ZqMFu@fN_Y:Mt(S',
                    parent: 'bYM=2!p=NjV`:H,p,,BO',
                    inputs: {
                        CONDITION: [
                            2,
                            '|xc0.ESGb_UL8|G?U=k$'
                        ],
                        SUBSTACK: [
                            2,
                            'ZI]m!w)%!^1XXaj(i;d,'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '|xc0.ESGb_UL8|G?U=k$': {
                    opcode: 'sensing_keypressed',
                    next: null,
                    parent: '(dww|HVQ([TW5f*B]?v;',
                    inputs: {
                        KEY_OPTION: [
                            1,
                            '?enW7zvwb%0rShX]1ZuB'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '?enW7zvwb%0rShX]1ZuB': {
                    opcode: 'sensing_keyoptions',
                    next: null,
                    parent: '|xc0.ESGb_UL8|G?U=k$',
                    inputs: {},
                    fields: {
                        KEY_OPTION: [
                            'right arrow',
                            null
                        ]
                    },
                    shadow: true,
                    topLevel: false
                },
                'fE+W=ZqMFu@fN_Y:Mt(S': {
                    opcode: 'control_if',
                    next: null,
                    parent: '(dww|HVQ([TW5f*B]?v;',
                    inputs: {
                        CONDITION: [
                            2,
                            '96zrR%(-,B;%HHi({V0V'
                        ],
                        SUBSTACK: [
                            2,
                            '%e7d/+VJZb@PYL[gAOm%'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '96zrR%(-,B;%HHi({V0V': {
                    opcode: 'sensing_keypressed',
                    next: null,
                    parent: 'fE+W=ZqMFu@fN_Y:Mt(S',
                    inputs: {
                        KEY_OPTION: [
                            1,
                            'M4Ccv1L%=V!^M0h9r,DD'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'M4Ccv1L%=V!^M0h9r,DD': {
                    opcode: 'sensing_keyoptions',
                    next: null,
                    parent: '96zrR%(-,B;%HHi({V0V',
                    inputs: {},
                    fields: {
                        KEY_OPTION: [
                            'left arrow',
                            null
                        ]
                    },
                    shadow: true,
                    topLevel: false
                },
                'ZI]m!w)%!^1XXaj(i;d,': {
                    opcode: 'motion_changexby',
                    next: null,
                    parent: '(dww|HVQ([TW5f*B]?v;',
                    inputs: {
                        DX: [
                            1,
                            [
                                4,
                                '10'
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '%e7d/+VJZb@PYL[gAOm%': {
                    opcode: 'motion_changexby',
                    next: null,
                    parent: 'fE+W=ZqMFu@fN_Y:Mt(S',
                    inputs: {
                        DX: [
                            1,
                            [
                                4,
                                '-10'
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                }
            },
            comments: {},
            currentCostume: 0,
            costumes: [
                {
                    name: 'paddle',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '490b114080ca03ea801aa77bebdc5b06',
                    md5ext: '490b114080ca03ea801aa77bebdc5b06.svg',
                    rotationCenterX: 40,
                    rotationCenterY: 8
                }
            ],
            sounds: [],
            volume: 100,
            layerOrder: 1,
            visible: true,
            x: 32,
            y: -145,
            size: 100.000000000001,
            direction: -90,
            draggable: false,
            rotationStyle: 'all around'
        },
        {
            isStage: false,
            name: 'Ball',
            variables: {},
            lists: {},
            broadcasts: {},
            blocks: {
                'N[!fB;NN]ZvEM%gjh?E2': {
                    opcode: 'event_whenflagclicked',
                    next: '3%}2mv1oyB6v6T)!C`N;',
                    parent: null,
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: true,
                    x: 15,
                    y: 22
                },
                '3%}2mv1oyB6v6T)!C`N;': {
                    opcode: 'motion_gotoxy',
                    next: 'hk)v%9S)8Eh{Cx9z)U0J',
                    parent: 'N[!fB;NN]ZvEM%gjh?E2',
                    inputs: {
                        X: [
                            1,
                            [
                                4,
                                20
                            ]
                        ],
                        Y: [
                            1,
                            [
                                4,
                                150
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'hk)v%9S)8Eh{Cx9z)U0J': {
                    opcode: 'motion_pointindirection',
                    next: '6Le~*Z=%Jl56!D,T!XWy',
                    parent: '3%}2mv1oyB6v6T)!C`N;',
                    inputs: {
                        DIRECTION: [
                            1,
                            [
                                8,
                                45
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '6Le~*Z=%Jl56!D,T!XWy': {
                    opcode: 'control_forever',
                    next: null,
                    parent: 'hk)v%9S)8Eh{Cx9z)U0J',
                    inputs: {
                        SUBSTACK: [
                            2,
                            'm3hg~S{eg2Qg1G4kLLS1'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'm3hg~S{eg2Qg1G4kLLS1': {
                    opcode: 'motion_ifonedgebounce',
                    next: 'i:klgy7!^0e;xH;%WwHL',
                    parent: '6Le~*Z=%Jl56!D,T!XWy',
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'i:klgy7!^0e;xH;%WwHL': {
                    opcode: 'motion_movesteps',
                    next: null,
                    parent: 'm3hg~S{eg2Qg1G4kLLS1',
                    inputs: {
                        STEPS: [
                            1,
                            [
                                4,
                                15
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '+a4uFC#C?kW_hdMRqFB#': {
                    opcode: 'event_whenflagclicked',
                    next: 'eGX3m4n4;|O.k8;K6!},',
                    parent: null,
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: true,
                    x: 15,
                    y: 402
                },
                'eGX3m4n4;|O.k8;K6!},': {
                    opcode: 'control_forever',
                    next: null,
                    parent: '+a4uFC#C?kW_hdMRqFB#',
                    inputs: {
                        SUBSTACK: [
                            2,
                            '2,aLIY.OGEi27IHc!R%]'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '2,aLIY.OGEi27IHc!R%]': {
                    opcode: 'control_if',
                    next: null,
                    parent: 'eGX3m4n4;|O.k8;K6!},',
                    inputs: {
                        CONDITION: [
                            2,
                            '.#3GnIES!A_xpg|Tck=Y'
                        ],
                        SUBSTACK: [
                            2,
                            'KLKEHUJZpC,AAz,M:QeJ'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '.#3GnIES!A_xpg|Tck=Y': {
                    opcode: 'sensing_touchingobject',
                    next: null,
                    parent: '2,aLIY.OGEi27IHc!R%]',
                    inputs: {
                        TOUCHINGOBJECTMENU: [
                            1,
                            'h#ObnDzv)]m%Il{vgywI'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'h#ObnDzv)]m%Il{vgywI': {
                    opcode: 'sensing_touchingobjectmenu',
                    next: null,
                    parent: '.#3GnIES!A_xpg|Tck=Y',
                    inputs: {},
                    fields: {
                        TOUCHINGOBJECTMENU: [
                            'Paddle'
                        ]
                    },
                    shadow: true,
                    topLevel: false
                },
                'KLKEHUJZpC,AAz,M:QeJ': {
                    opcode: 'motion_turnright',
                    next: 'U(Ls3Ed]aMsJGROOPKMz',
                    parent: '2,aLIY.OGEi27IHc!R%]',
                    inputs: {
                        DEGREES: [
                            3,
                            'L4YDUvw`C-%h#y}KGI0G',
                            [
                                4,
                                10
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'L4YDUvw`C-%h#y}KGI0G': {
                    opcode: 'operator_random',
                    next: null,
                    parent: 'KLKEHUJZpC,AAz,M:QeJ',
                    inputs: {
                        FROM: [
                            1,
                            [
                                4,
                                160
                            ]
                        ],
                        TO: [
                            1,
                            [
                                4,
                                200
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'U(Ls3Ed]aMsJGROOPKMz': {
                    opcode: 'motion_movesteps',
                    next: null,
                    parent: 'KLKEHUJZpC,AAz,M:QeJ',
                    inputs: {
                        STEPS: [
                            1,
                            [
                                4,
                                15
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'FB,B@Y9qtIU{@j{f()`C': {
                    opcode: 'event_whenflagclicked',
                    next: 'vhQ;YGMNeeI4pI}i?,P8',
                    parent: null,
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: true,
                    x: 24,
                    y: 768
                },
                'vhQ;YGMNeeI4pI}i?,P8': {
                    opcode: 'control_forever',
                    next: null,
                    parent: 'FB,B@Y9qtIU{@j{f()`C',
                    inputs: {
                        SUBSTACK: [
                            2,
                            'b%x3wh{z7bBf2JMW0?Tv'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                'b%x3wh{z7bBf2JMW0?Tv': {
                    opcode: 'control_if',
                    next: null,
                    parent: 'vhQ;YGMNeeI4pI}i?,P8',
                    inputs: {
                        CONDITION: [
                            2,
                            '+3DTIx8mK[1v6cAKRfJu'
                        ],
                        SUBSTACK: [
                            2,
                            '0Ead#.Fb9?]Jvv1{+2rq'
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '+3DTIx8mK[1v6cAKRfJu': {
                    opcode: 'sensing_touchingcolor',
                    next: null,
                    parent: 'b%x3wh{z7bBf2JMW0?Tv',
                    inputs: {
                        COLOR: [
                            1,
                            [
                                9,
                                '#ff0000'
                            ]
                        ]
                    },
                    fields: {},
                    shadow: false,
                    topLevel: false
                },
                '0Ead#.Fb9?]Jvv1{+2rq': {
                    opcode: 'looks_nextcostume',
                    next: null,
                    parent: 'b%x3wh{z7bBf2JMW0?Tv',
                    inputs: {},
                    fields: {},
                    shadow: false,
                    topLevel: false
                }
            },
            comments: {},
            currentCostume: 0,
            costumes: [
                {
                    name: 'Ball-a',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '4593f044d8e61abfdff9a0e78aa574d7',
                    md5ext: '4593f044d8e61abfdff9a0e78aa574d7.svg',
                    rotationCenterX: 22,
                    rotationCenterY: 22
                },
                {
                    name: 'Ball-b2',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '46ff4f8c9c9fdca16bfa7894aacbaa93',
                    md5ext: '46ff4f8c9c9fdca16bfa7894aacbaa93.svg',
                    rotationCenterX: 22,
                    rotationCenterY: 22
                },
                {
                    name: 'Ball-c',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '75949befa2b76acf4657831c8c557085',
                    md5ext: '75949befa2b76acf4657831c8c557085.svg',
                    rotationCenterX: 22,
                    rotationCenterY: 22
                },
                {
                    name: 'Ball-d',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '6a2132aedd0e17ee9f234e5620997874',
                    md5ext: '6a2132aedd0e17ee9f234e5620997874.svg',
                    rotationCenterX: 22,
                    rotationCenterY: 22
                },
                {
                    name: 'Ball-e',
                    bitmapResolution: 1,
                    dataFormat: 'svg',
                    assetId: '9a59eb1a8c6520d766c853eac4b1aaf2',
                    md5ext: '9a59eb1a8c6520d766c853eac4b1aaf2.svg',
                    rotationCenterX: 22,
                    rotationCenterY: 22
                }
            ],
            sounds: [
                {
                    name: 'water_drop',
                    assetId: '3e18cdc8d21c501d9c5d14576ff0fc86',
                    dataFormat: 'wav',
                    format: 'adpcm',
                    rate: 22050,
                    sampleCount: 12193,
                    md5ext: '3e18cdc8d21c501d9c5d14576ff0fc86.wav'
                }
            ],
            volume: 100,
            layerOrder: 2,
            visible: true,
            x: -169.88532300390645,
            y: 25.768484519556125,
            size: 120.00000000000102,
            direction: -8.00000000000037,
            draggable: false,
            rotationStyle: "don't rotate"
        }
    ],
    monitors: [],
    extensions: [],
    meta: {
        semver: '3.0.0',
        vm: '15.3.0',
        agent: ''
    }
});

export default projectData;
