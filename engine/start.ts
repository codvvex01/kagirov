import '../base.css'
import '../detail.css'
import '../nav.css'
import '../genesis.css'
import {initNav} from '../nav.js'
const host=document.querySelector<HTMLElement>('#content')!
const module=await (location.search==='?solid'?import('./solid'):import('./dom'))
const view=module.mount(host)
initNav(document.querySelector<HTMLElement>('#nav')!,view.select)
addEventListener('pagehide',e=>{if(!e.persisted)view.dispose()})
performance.mark('mounted')
host.dataset.ready='true'