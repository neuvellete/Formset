// A small, offline command grammar. The saved state contains pantry IDs only.
// It can filter known foods, but cannot verify ingredients or cross-contact.
;(() => {
  'use strict'
  const pantry = new Map(window.formsetPantry.map(food => [food.id, food]))
  const fields = ['avoid', 'prefer', 'only']
  const words = text => text.split(' ').filter(Boolean)
  const types = (...wanted) => [...pantry.values()].filter(f => wanted.includes(f.type)).map(f => f.id)
  const unique = items => [...new Set(items)]
  const spaced = text => text.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  const normal = text => text.toLowerCase().normalize('NFKC')
    .replace(/['’‘`]/g, '').replace(/[-‐‑–—/]+/g, ' ').replace(/\s+/g, ' ').trim()
  const labels = {roti:'Roti', egg:'Eggs', rice:'Rice', chicken:'Chicken', lentils:'Lentils', curd:'Curd',
    milk:'Milk', palak:'Spinach', wheatBread:'Wheat bread', soyChunks:'Soy chunks'}
  const label = id => pantry.has(id) ? (labels[id] || pantry.get(id).name.split(',')[0]) : 'Unknown food'
  function clean(value) {
    const result = {}
    for (const field of fields) {
      const list = value?.[field]
      result[field] = Array.isArray(list) ? unique(list.filter(id => pantry.has(id))) : []
    }
    if(['protein','fiber'].includes(value?.focus))result.focus=value.focus
    const excluded = new Set(result.avoid)
    result.prefer = result.prefer.filter(id => !excluded.has(id) && (!result.only.length || result.only.includes(id)))
    return result
  }

  // Longest phrases win. For instance, "eggplant" and "egg white" must
  // never be parsed as the separate word "egg". Pantry search tags include
  // loose associations, so only explicit, reviewed synonyms are used here.
  const lexicon = new Map()
  let longest = 1
  function register(names, entry) {
    for (const name of names.split('|')) {
      const key = normal(name)
      lexicon.set(key,entry)
      longest = Math.max(longest,words(key).length)
    }
  }
  function food(id, names, exclude = id) {
    const avoid = typeof exclude === 'string' ? words(exclude) : exclude
    register(names,{id,avoid})
  }
  for (const f of pantry.values()) {
    const base = f.name.split(',')[0]
    food(f.id,spaced(f.id)+'|'+base+'|'+f.name.replace(/, /g,' '))
  }
  const aliases = {
    roti:'rotis|rotty|rotti|roty|rooti|chappati|chapati|chapatis|chapathi|chapattis|chappathi|chapatti|phulka|phulkas|flatbread|whole wheat roti',
    paratha:'parantha|parathas|parotta',naan:'naans',pita:'pita bread',
    idli:'idly|idlis|idlies|iddli',dosa:'dosai|dosas|dhosha|dosa',sambar:'sambhar|sambaar',
    upma:'uppuma|uppumavu',murmura:'puffed rice|muri|pori',sabudana:'sago',
    whiteBread:'white toast',pasta:'spaghetti|macaroni|penne',riceNoodles:'vermicelli|rice noodle|rice sevai',
    bulgur:'dalia|broken wheat',barley:'jau',atta:'wheat flour|gehun',jowar:'sorghum',semolina:'suji|sooji|rava',
    brownRice:'whole grain rice',parboiled:'parboiled rice|puzhukkalari',corn:'maize|bhutta|makka',
    dal:'tadka dal|dal tadka|dal with ghee',rajma:'kidney bean|red beans',moong:'moong dal|mung beans|mung|moong dhal|cherupayar',
    toor:'toor dal|arhar dal|arhar|tur dal|pigeon pea',urad:'urad dal|ulundu|uzhunnu',splitPeas:'matar dal',
    lobia:'cowpeas|vanpayar',sprouts:'moong sprouts|bean sprouts',peas:'matar|pattani|green pea',
    besan:'gram flour|chickpea flour',soyChunks:'soya chunks|soy nuggets|soya nuggets|meal maker|tvp',
    tofu:'bean curd|soy paneer',soyMilk:'soya milk|soy drink',soybeans:'soya beans|soy beans|soybean',
    omelette:'omelet|omelets|omelettes',scrambled:'egg bhurji|anda bhurji|scrambled eggs|bhurji',
    eggWhite:'egg whites|anda white',friedEgg:'fried eggs|sunny side up',egg:'boiled eggs|hard boiled egg|hard boiled eggs',
    chicken:'chicken breasts|roast chicken|grilled chicken|chicken breast',thigh:'chicken thighs',
    drumstick:'chicken drumsticks',goat:'mutton|goat meat',beef:'keema|ground beef',
    prawns:'prawn|shrimp|shrimps',sardines:'sardine|mathi',mackerel:'ayala',anchovies:'anchovy',
    vegBiryani:'veg biryani|veg biriyani|vegetable biryani|pulao',chickenBiryani:'chicken biriyani',
    fishCurry:'meen curry|fish gravy',chickenCurry:'chicken gravy',palakPaneer:'spinach paneer',
    milkLow:'low fat milk|skimmed milk|reduced fat milk',greek:'greek yogurt|greek yoghurt',
    buttermilk:'chaas|moru|mattha',paneer:'panir|indian cottage cheese',cottage:'cottage cheese',
    cheddar:'cheddar',vegCurry:'vegetable curry|sabzi',pakora:'pakoras|pakoda',
    sweetPotato:'sweet potatoes|shakarkandi',plantain:'plantains|raw banana|vazhakka',taro:'arbi|chembu',cassava:'tapioca|kappa',
    okra:'bhindi|lady finger|ladies finger|vendakka',eggplant:'brinjal|baingan|aubergine|eggplants',
    broccoli:'brocoli',beetroot:'beet|beets|chukandar',radish:'mooli',carrot:'carrots|gajar',
    greenBeans:'french beans|string beans|green bean',tomato:'tomatoes|tamatar|thakkali',onion:'onions|pyaaz|pyaz|ulli',
    cucumber:'cucumbers|kheera',zucchini:'courgette',mushrooms:'mushroom',cauliflower:'gobi|gobhi|phool gobi',
    lauki:'doodhi|bottle gourd',karela:'bitter melon|pavakka',torai:'tori|luffa',pumpkin:'kaddu|mathanga',
    moringa:'moringa pods|muringakka',moringaLeaves:'muringa leaves|drumstick leaves',
    garlic:'lasun|lehsun',ginger:'adrak|inji',coriander:'cilantro|dhania',mint:'pudina',tamarind:'imli|puli',
    cumin:'jeera',turmeric:'haldi',pepper:'kali mirch',methi:'fenugreek',cinnamon:'dalchini',cardamom:'elaichi',
    apple:'apples|seb',orange:'oranges|santra',mango:'mangoes|mangos|aam',guava:'guavas|amrood|perakka',
    watermelon:'tarbooz',papaya:'papayas|papita',cantaloupe:'kharbuja',mandarin:'tangerine',
    kiwi:'kiwifruit',sugarApple:'sitaphal',sapodilla:'chikoo',pomegranate:'anar|pomegranate',jackfruit:'chakka|kathal',
    grapes:'grape|angoor',pear:'pears',plum:'plums',peach:'peaches',blueberries:'blueberry',strawberries:'strawberry',
    dates:'khajoor',figs:'anjeer',raisins:'kishmish',pineapple:'ananas',avocado:'avocados|butter fruit',
    almonds:'almond|badam',cashews:'cashew|kaju',walnuts:'walnut|akhrot',pistachios:'pistachio|pista',
    flax:'flaxseeds|flax seeds|linseed|alsi',pumpkinSeeds:'pepitas',chia:'chia seed',
    peanutOil:'ground nut oil',sunflower:'sunflower seeds',mustardOil:'sarson tel',sesameOil:'gingelly oil|til oil',
    coconutOil:'nariyal oil',ghee:'clarified butter|ney',blackCoffee:'coffee',blackTea:'chai|tea',sugar:'cheeni'
  }
  for (const [id,names] of Object.entries(aliases)) food(id,names)
  // Preferences point to a concrete pantry item. Exclusions also cover known
  // preparations and derivatives, using the ingredient assumptions in pantry.md.
  const groups = []
  function group(name, id, names, members) {
    const ids = unique(typeof members === 'string' ? words(members) : members)
    groups.push({name,ids})
    food(id,names,ids)
  }
  const dairy = types('dairy')
  const animal = types('egg','meat','fish')
  const wheat = 'roti paratha naan pita upma wheatBread whiteBread pasta semolina atta couscous bulgur samosa catfish'
  const groundnuts = 'peanuts peanutButter peanutOil'
  const treeNuts = 'almonds cashews walnuts pistachios'
  group('Eggs','egg','egg|eggs|anda|anday|ande|mutta|motta|egg products',types('egg'))
  group('Dairy','milk','milk|dairy|dairy products|milk products|cow milk|cows milk|doodh|dudh|paal|lactose',dairy)
  group('Cheese','paneer','cheese|cheeses','paneer palakPaneer cottage mozzarella cheddar')
  group('Paneer','paneer','paneer|panir','paneer palakPaneer')
  group('Curd','curd','curd|curds|dahi|thayir|thair','curd yogurt greek buttermilk lentilCurry vegCurry')
  food('yogurt','yogurt|yoghurt|yoghurt drinks','curd yogurt greek buttermilk lentilCurry vegCurry')
  group('Butter','butter','butter|makhan','butter ghee vegBiryani')
  group('Chicken','chicken','chicken|chickens|poultry|murgh|kozhi|chiken','chicken thigh drumstick chickenCurry chickenBiryani')
  group('Red meat','goat','red meat','beef goat')
  group('Meat','chicken','meat|meats',types('meat'))
  group('Seafood','tilapia','fish|fishes|seafood|sea food|meen|machli',types('fish'))
  group('Shellfish','prawns','shellfish|shell fish','prawns mussels clams fishCurry')
  food('prawns','prawn|prawns|shrimp|shrimps','prawns fishCurry')
  group('Non-veg','chicken','non veg|nonveg|non vegetarian|nonvegetarian',animal)
  group('Rice','rice','rice|chawal|basmati|sadam|choru|annam|bhat|cooked rice',
    'rice brownRice parboiled riceFlour riceNoodles murmura idli dosa vegBiryani chickenBiryani')
  group('Wheat','roti','wheat|whole wheat|gehun',wheat)
  group('Gluten sources','roti','gluten',wheat+' barley oats porridge pakora')
  group('Bread','wheatBread','bread|breads|toast|sandwich','wheatBread whiteBread naan pita')
  group('Oats','oats','oats|oat|rolled oats|oatmeal','oats porridge')
  group('Chickpeas','chickpeas','chickpeas|chickpea|chana|channa|chole|kabuli chana|garbanzo|garbanzo beans|bengal gram',
    'chickpeas besan hummus pakora lentilCurry')
  group('Lentils','lentils','lentils|lentil|dal|dhal|daal|dall|masoor|masoor dal|parippu',
    'lentils dal lentilCurry moong toor urad splitPeas sambar idli dosa')
  group('Soy','soyChunks','soy|soya|soya products|soy products','soybeans soyChunks soyMilk tofu edamame')
  group('Beans','rajma','bean|beans','rajma whiteBeans blackBeans lima pinto lobia greenBeans soybeans moong')
  group('Potato','potato','potato|potatoes|aloo|batata|urulakizhangu','potato samosa')
  group('Spinach','palak','palak|spinach|cheera|keerai|saag','palak spinach palakPaneer')
  group('Cabbage','cabbageCooked','cabbage|patta gobhi','cabbage cabbageCooked')
  group('Capsicum','greenPepper','capsicum|bell pepper|bell peppers|capsicums','greenPepper redPepper')
  group('Chilli','chilli','chilli|chillies|chili|chilies|mirchi','chilli chilliPowder')
  group('Banana','banana','banana|bananas|kela|vazha pazham|pazham','banana plantain')
  group('Lemon','lemon','lemon|lemons|nimbu','lemon lemonJuice')
  group('Peanuts','peanuts','peanuts|peanut|ground nuts|groundnut|groundnuts|ground nut|moongphali|mungfali|nilakkadala',groundnuts)
  group('Tree nuts','almonds','tree nuts|tree nut',treeNuts)
  group('Nuts','almonds','nuts|nut|mixed nuts',treeNuts+' '+groundnuts)
  group('Sesame','sesame','sesame|sesame seeds|sesame seed|til|ellu','sesame sesameOil tahini hummus')
  group('Coconut','coconut','coconut|coconuts|thenga|nariyal','coconut coconutOil coconutWater coconutMilk')
  group('Mustard','mustard','mustard|sarson|rai','mustard mustardGreens mustardOil')
  group('Sunflower','sunflower','sunflower','sunflower sunflowerOil')
  group('Oils','sunflowerOil','oil|oils|cooking oil','peanutOil coconutOil sunflowerOil mustardOil sesameOil oliveOil')
  groups.sort((a,b)=>b.ids.length-a.ids.length)
  function describe(ids, compress) {
    const pool = new Set(ids), names = []
    if (compress) for (const group of groups) {
      if (!group.ids.every(id => ids.includes(id)) || !group.ids.some(id => pool.has(id))) continue
      names.push(group.name)
      group.ids.forEach(id => pool.delete(id))
    }
    names.push(...[...pool].map(label))
    return names.slice(0,4).join(', ') + (names.length>4 ? ' +'+(names.length-4)+' more' : '')
  }
  function summary(prefs) {
    const {avoid,prefer,only,focus} = clean(prefs)
    return [avoid.length && 'Avoid '+describe(avoid,true), prefer.length && 'Prefer '+describe(prefer,false),
      only.length && 'Use only '+describe(only,false), focus && 'Favor '+focus+' sources'].filter(Boolean).join(' · ') || 'No extra food preferences'
  }

  const command = (names,op) => register(names,{op})
  command('no|not|never|without|except|exclude|excludes|excluding|avoid|avoiding|i want to avoid|i prefer to avoid|i need to avoid|i want to exclude|i want to remove|i would like to avoid|skip|remove|dislike|hate|cant|cannot|dont|wont|unable to|intolerant to|instead of|rather than|leave out|cut out|take out|neither|anything but|no more|i do not|can not|i have no|do not|do not eat|i eat neither|i have not got|i do not have|i dont have','avoid')
  command('prefer|include|add|love|like|yes|want|use|with|plus|more|i can|can eat|can have|can buy|i have|i eat|i am eating|ive got|i enjoy|i need|i can also eat|i can also have|i also like|i would like|i like|i prefer|i want|i love|i also eat|using|including','prefer')
  command('only|only have|only eat|only use|use only|i only have|i only eat|i have only|i eat only|i can only eat|i can eat only|i can only have|just have|i just have|i have just|i have access only to|i only have access to','only')
  command('replace|swap|switch|substitute','swap')
  command('allow|unblock|unban|stop avoiding|allow again|bring back|i can now eat|now i can eat','allow')
  command('vegetarian|veg|pure veg|pure vegetarian|veggie|veg only|only veg|vegetarian only|only vegetarian|vegetarian diet','veg')
  command('vegan|vegan only|only vegan|plant based','vegan')
  command('free|not allowed|is not allowed|are not allowed|is off limits|are off limits|isnt allowed|arent allowed','negativeEnd')
  command('is ok|are ok|is okay|are okay|is fine|are fine|works|is allowed|are allowed','positiveEnd')
  command('but|however|instead|though','contrast')
  command('day|one day|a day|1 day|today|todays|tomorrow|daily|this day','day')
  command('week|weekly|7 days|seven days|7 day|seven day|whole week|full week','week')
  command('plan|plans|menu|menus|generate|build|create|make|show|suggest|prepare|another|regenerate|retry|new|rebuild|shuffle|different|reroll','plan')
  const filler = new Set(words('i im ive had am is are me my mine to eat eating eats have get buy afford tolerate digest for this that next a an on the in from of and or nor also please pls plz foods food diet meals meal dinner lunch snack snacks breakfast per all at can do u you make again now actually really either anymore any some just even too would it be currently available cooked boiled fresh simple cheap budget low cost affordable healthy balanced ingredients inexpensive home high protein more'))
  function tokenize(text) {
    const parts=words(text.replace(/[,.!?;:\n]/g,' $& ').replace(/[+&]/g,' and '))
    const result=[]
    for(let i=0;i<parts.length;){
      let match
      for(let n=Math.min(parts.length-i,longest);n>0;n--){
        const key=parts.slice(i,i+n).join(' ')
        const found=lexicon.get(key)
        if(found){match={...found,key};i+=n;break}
      }
      if(match)result.push(match)
      else {
        const key=parts[i++]
        if(/[.!?;]/.test(key))result.push({op:'stop',key})
        else if(![',',':'].includes(key)&&!filler.has(key))result.push({op:'unknown',key})
      }
    }
    return result
  }

  function parse(input, previous) {
    const base=clean(previous)
    const fail=message=>({prefs:base,changed:false,blocked:true,message,scope:null})
    const done=(value,message,scope=null)=>{
      const prefs=clean(value)
      return {prefs,changed:JSON.stringify(prefs)!==JSON.stringify(base),blocked:false,message,scope}
    }
    const help='Try “no eggs, I prefer roti” or “plan my week”.'
    if(typeof input!=='string'||!input.trim())return fail(help)
    if(input.length>500)return fail('Try a shorter list of foods. I haven’t changed your preferences.')
    let text=normal(input.replace(/\n/g,'; '))
    if(/allerg|anaphyla|coeliac|celiac|epipen|cross contact|cross contamin|intolerance/.test(text))
      return fail('I can’t screen for allergens, hidden ingredients or cross-contact. I haven’t changed your preferences. Check labels and recipes with a qualified professional before planning meals.')
    const reset=text.replace(/[.?!]/g,'').trim()
    if(/^(?:clear|reset|forget|remove)(?: all)?(?: my)?(?: food| meal)?(?: preferences| limits| restrictions| rules| filters| everything| all)$/.test(reset)||/^(?:clear|reset)$/.test(reset))
      return done({},'Cleared your extra food preferences. Your diet setting still applies.')
    if(/^(?:clear|reset|forget|remove)(?: my)? (?:only|only list|pantry|pantry list|shopping limit)$/.test(reset))
      return done({...base,only:[]},'You can use other foods again. I kept your exclusions.')
    if(/^(?:clear|reset|forget)(?: my)? (?:likes|favorites|preferred foods)$/.test(reset))
      return done({...base,prefer:[]},'Cleared your preferred foods. I kept your exclusions.')
    text=text.replace(/\b(?:i )?(?:do not|dont) have (?:the )?money (?:to buy|for)\b/g,'avoid')
      .replace(/\bveg(?:etarian)? food only\b/g,'veg only')
      .replace(/\b(?:my budget is low|on a budget|low budget|budget meals?)\b/g,'plan')
      .replace(/\b(?:with|i want|i need|include) (no|without|only|a plan|a menu|a meal)\b/g,'$1')
      .replace(/\b(?:i )?(?:can|could) (?:you|u)\b/g,'')
      .replace(/\b(?:im|i am) (?:a )?non ?vegetarian\b/g,'non veg')
      .replace(/\b(?:no|avoid|without) (egg|dairy|milk|nut|peanut|gluten) free\b/g,'unclear')
      .replace(/\b(?:eggless|eggfree)\b/g,'egg free')
      .replace(/\b(lactose|gluten|dairy|nut|peanut)free\b/g,'$1 free')
      .replace(/\blactose intolerant\b/g,'no dairy')
      .replace(/\b(?:i )?(?:dont|do not|cant|cannot|wont|can not|never) (?:eat|want|have|like|include|add|use|prefer|take|tolerate|digest|buy|afford|consume)\b/g,'avoid')
      .replace(/\b(?:i )?can (?:eat|have) ([a-z ]+?) (?:again|now)\b/g,'allow $1')
      .replace(/\bremove ([a-z ]+?) from (?:my )?(?:avoid|excluded|blocked) list\b/g,'allow $1')
      .replace(/\b(?:egg|eggs) whites\b/g,'egg whites')
      .replace(/\b((?:swap|replace|switch|substitute)(?: from)? [a-z ]+?) (?:for|to) /g,'$1 with ')
    // Change food ranking, never a calorie or nutrient target. A negated
    // or conflicting request needs clarification before choosing a focus.
    let focus=base.focus
    const boost=/\b(?:high(?:er)?|more|extra|focus on|rich in) (protein|fiber|fibre)\b|\b(protein|fiber|fibre) rich\b/g
    const matches=Array.from(text.matchAll(boost))
    if(matches.length){
      if(matches.length!==1||/\b(?:no|not|without|avoid|dont want|cant eat) (?:a )?(?:high|more|extra|protein rich|fib\w+ rich)/.test(text))
        return fail('Choose one focus, “more protein” or “more fiber”, or use “balanced menu”.')
      focus=(matches[0][1]||matches[0][2])==='protein'?'protein':'fiber'
      text=text.replace(boost,'plan')
    }else if(/\bbalanced (?:menu|plan|meals?)\b/.test(text))focus=null
    const tokens=tokenize(text)
    // "Rice and dal only" puts the limiter after the list.
    const end=tokens.at(-1)?.op==='stop'?tokens.length-2:tokens.length-1
    if(tokens[end]?.key==='only'&&tokens[end-1]?.id&&tokens.slice(0,end).every(t=>t.id||t.op==='prefer')){
      tokens.splice(end,1)
      if(tokens[0].op==='prefer')tokens.shift()
      tokens.unshift({op:'only',key:'only'})
    }
    const unknown=tokens.find(t=>t.op==='unknown')
    if(unknown){
      const word=unknown.key.match(/^[a-z]{2,26}$/)?.[0]
      return fail('I couldn’t match '+(word?'“'+word+'”':'part of that')+'. Nothing changed. Try a pantry food name or a simpler request.')
    }
    const ambiguous='I’m unsure which foods to leave out. Nothing changed. Separate the choices, for example “avoid eggs, prefer roti”.'
    const changes={avoid:new Set(),prefer:new Set(),only:new Set(),allow:new Set()}
    let mode='',pending=false,swapping=false,scope=null,plan=false,afterContrast=false,hasRule=false
    for(let i=0;i<tokens.length;i++){
      const token=tokens[i],op=token.op
      if(op==='day'||op==='week'){
        if(scope&&scope!==op)return fail('Choose one day or a full week.')
        scope=op;continue
      }
      if(op==='plan'){plan=true;if(pending&&mode==='prefer'){pending=false;mode=''}continue}
      if(op==='stop'||op==='contrast'){
        if(pending||swapping)return fail(ambiguous)
        mode='';afterContrast=op==='contrast';continue
      }
      if(op==='veg'||op==='vegan'){
        if(mode==='avoid'||mode==='allow'||swapping)return fail(ambiguous)
        for(const id of op==='vegan'?[...animal,...dairy]:animal)changes.avoid.add(id)
        hasRule=true;mode='';pending=false;continue
      }
      if(op==='swap'){
        if(pending||swapping)return fail(ambiguous)
        mode='avoid';swapping=true;pending=true;continue
      }
      if(op){
        if(!Object.hasOwn(changes,op))return fail(ambiguous)
        if(swapping){
          if(token.key!=='with'||pending)return fail('Try “replace rice with roti”.')
          swapping=false
        }else if(token.key==='with'&&mode==='avoid')return fail(ambiguous)
        if(pending&&mode!==op&&!(mode==='prefer'&&op==='only'))return fail(ambiguous)
        if(pending&&mode==='avoid'&&op==='avoid')return fail(ambiguous)
        mode=op;pending=true;afterContrast=false;continue
      }
      let intent=mode||'prefer'
      const suffix=tokens[i+1]?.op
      if(suffix==='negativeEnd'||suffix==='positiveEnd'){
        const override=suffix==='negativeEnd'?'avoid':'prefer'
        if(pending&&mode!=='prefer')return fail(ambiguous)
        if(!pending&&tokens[i-1]?.id&&mode!==override&&suffix==='negativeEnd')return fail(ambiguous)
        intent=override;i++
      }else if(afterContrast&&!mode)return fail(ambiguous)
      if(['nonveg','non veg','non vegetarian','nonvegetarian','gluten','lactose'].includes(token.key)&&intent==='prefer')
        return fail('Use Food settings to set your diet, or name a food to include. '+help)
      if(intent==='avoid'||intent==='allow')for(const id of token.avoid)changes[intent].add(id)
      else changes[intent].add(token.id)
      pending=false;hasRule=true;afterContrast=false
    }
    if(pending||swapping)return fail(ambiguous)
    if(!hasRule&&!scope&&!plan)return fail(help)
    if(!hasRule)return done({...base,focus},'I’ll use your current food preferences.',scope||(focus!==base.focus?null:'day'))
    const {avoid,prefer,only,allow}=changes
    if([...allow,...prefer,...only].some(id=>avoid.has(id)))return fail('That asks to include and avoid the same food. Send one choice for it.')
    const blocked=base.avoid.find(id=>(prefer.has(id)||only.has(id))&&!allow.has(id))
    if(blocked)return fail(label(blocked)+' is on your avoid list. To change that, say “allow '+label(blocked).toLowerCase()+' again”.')
    const restricted=only.size?[...only]:base.only
    const next={focus,avoid:unique([...base.avoid.filter(id=>!allow.has(id)),...avoid]),
      prefer:unique([...prefer,...base.prefer]),only:restricted.filter(id=>!avoid.has(id))}
    if(restricted.length&&!next.only.length)return fail('That would leave no foods in your list. Try “clear only list” or give me a new list.')
    if(next.only.length&&[...prefer].some(id=>!next.only.includes(id)))
      return fail('That food is outside your “only” list. Send a new list or say “clear only list”.')
    const caution=avoid.size?' Check ingredient labels and recipes. These filters cannot screen for allergens.':''
    return done(next,summary(next)+'.'+caution,scope||(plan?'day':null))
  }
  window.foodRules={parse,clean,label,summary}
})()
