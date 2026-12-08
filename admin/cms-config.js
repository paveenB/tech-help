window.decapPilotConfig = {
  load_config_file: false,
  backend: {name: 'test-repo'},
  publish_mode: 'editorial_workflow',
  site_url: 'https://paveenb.github.io/tech-help',
  display_url: 'https://paveenb.github.io/tech-help',
  media_folder: 'assets/cms-pilot',
  public_folder: '/tech-help/assets/cms-pilot',
  collections: [
    {
      name: 'guides', label: 'Guides', delete: false,
      files: [{
        name: 'mac-settings', label: 'Find Mac settings', file: 'content/pilot/mac-settings.json', format: 'json',
        fields: [
          {name:'title',label:'Guide title',widget:'string'},
          {name:'summary',label:'Short introduction',widget:'text'},
          {name:'owner',label:'Content owner',widget:'string'},
          {name:'device',label:'Device',widget:'select',options:['Mac','iPad','Windows','Room technology']},
          {name:'source',label:'Source guide link',widget:'string',hint:'Relative public site link, including a section anchor when useful.'},
          {name:'image',label:'Screenshot',widget:'image',required:false,hint:'Use a privacy-safe sample image in this sandbox.'},
          {name:'image_alt',label:'Screenshot alternative text',widget:'string',required:false},
          {name:'steps',label:'Instructions',widget:'list',min:1,field:{name:'step',label:'Step',widget:'text'}},
          {name:'note',label:'Note',widget:'text',required:false}
        ]
      }]
    },
    {
      name: 'electra', label: 'Electra Knowledge', delete: false,
      files: [{
        name:'answers',label:'Prepared answers',file:'electra-knowledge.json',format:'json',
        fields:[
          {name:'version',widget:'hidden',default:1},
          {name:'mode',widget:'hidden',default:'guided-prototype'},
          {name:'description',widget:'hidden'},
          {name:'entries',label:'Answers',widget:'list',summary:'{{fields.title}}',min:1,fields:[
            {name:'id',label:'Answer ID',widget:'string',pattern:['^[a-z0-9]+(?:-[a-z0-9]+)*$','Use lowercase words separated by hyphens.'],hint:'Keep existing IDs unchanged; use a unique ID for a new answer.'},
            {name:'title',label:'Answer title',widget:'string'},
            {name:'terms',label:'Search words and phrases',widget:'text'},
            {name:'url',label:'Source guide link',widget:'string'},
            {name:'steps',label:'Answer steps',widget:'list',min:1,field:{name:'step',label:'Step',widget:'text'}}
          ]}
        ]
      }]
    }
  ]
};
