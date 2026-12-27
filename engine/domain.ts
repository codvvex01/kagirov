export type Model='claude-fable-5'|'claude-haiku-4-5'|'claude-opus-4-6'|'claude-opus-4-7'|'claude-opus-4-8'|'claude-opus-5'|'claude-sonnet-4-6'|'claude-sonnet-5'|'gpt-5.6-luna'|'gpt-6-astra'|'gpt-6-luna'|'gpt-6-sol'|'gpt-6.1-sol'|'gpt-6.1-terra'|'gpt-6.2-astra'|'gpt-6.2-sol'|'gpt-6.3-astra'
type ID=string
export interface SetRow {weight:number;reps:number;done:boolean}
export interface Exercise {name:string;sets:SetRow[];rest:number}
export interface Day {id:ID;name:string;weekday:number;exercises:Exercise[]}
export interface Plan {id:ID;name:string;days:Day[]}
export interface Workout extends Day {started:number;date:string;duration:number}
export interface Attachment {id:ID;name:string;size:number;image:boolean}
export interface Message {role:'assistant'|'user';time:number;content:string;files?:Attachment[]}
export interface Chat {id:ID;key:'claude'|'chatgpt';draft:string;model:Model;effort:string;count:number}
export type Consent=Readonly<Record<'programs'|'history'|'progress'|'measurements'|'changes',boolean>>
export type Card='sport'|'meal'|'water'|'task'|'health'
export interface Preferences {hidden:Card[];water:boolean;quick:number[]}
export interface Theme {colors:Record<string,string|number>;sections:Record<string,Record<string,string|number>>}
export interface Settings {sound:boolean;vibrate:boolean;quality:'auto'|'low'|'balanced'|'high';look?:{current:Theme}}
type Row={id:ID;date:string;rev:number}
export type Nutrients={kcal:number;proteinG:number;fatG:number;carbsG:number}
export type RecordEntry=Row&({kind:'water';ml:number}|({kind:'meal'|'template';name:string;amount:number;images?:ID[]}&Nutrients)|{kind:'task';name:string;exceptions:Record<string,unknown>}|{kind:'health';hours?:number})
export interface Snapshot {programs:Plan[];history:Workout[];settings:Settings;daily:null|(Preferences&{rows:RecordEntry[]})}
export interface View {select(tab:number):void;dispose():void}
export const labels=['Тренировка','Питание','Вода','Распорядок','Восстановление']
export const rows=Array.from({length:2000},(_,i)=>'Тренировка '+(i+1))
export function page(i:number){return rows.slice(i*50,i*50+50)}
export function energy(input:string):string{
 const g=Number(input.replace(',','.'))
 return Number.isFinite(g)&&g>0&&g<=100000?Math.round(g*5.1)+' ккал':'Уточните массу'
}