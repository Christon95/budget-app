export const CATS: Record<string, string> = {Lebensmittel:'#2f7d5b',Essen:'#c9822b',Haushalt:'#8a6d3b',Wohnen:'#1f5c4a',Transport:'#3b6ea5',Auto:'#4f5d9c',Versicherung:'#7a5aa6',Krankenkasse:'#a05a9c',Gesundheit:'#c25b5b',Kinder:'#e0a030',Shopping:'#b3487a',Freizeit:'#2a9d8f',Reisen:'#2a7fb0',Abos:'#8a8f3c',Steuern:'#6b7280',Geschenke:'#d46a8a',Hochzeit:'#b08968',Sonstiges:'#7d8791',Gehalt:'#2f7d5b','Rückerstattung':'#5f9ea0'};
export const BASE_CATS: Record<string, string> = {...CATS};
export const alpha = (a: string, b: string): number => a.localeCompare(b, 'de-CH', {sensitivity:'base'});
export const INC = ['Gehalt', 'Geschenke', 'Sonstiges'];
export const SAVE = ['Sparen', 'Rücklage', 'Vorsorge', 'Invest', 'Immobilie', 'Hypothek'];
export const SPEND = ['Konto', 'Bargeld', 'Kreditkarte'];
export const PAL = ['#c2410c','#0e7490','#6d28d9','#be185d','#4d7c0f','#a16207','#0369a1','#9f1239'];
export const ACCOUNT_GROUPS = ['Zahlungskonto', 'Sparkonto', 'Weitere'];
export interface AccountGroupSource { type: string; group?: string }
export const accountGroup = (account: AccountGroupSource): string => ACCOUNT_GROUPS.includes(account.group || '') ? account.group! : ['Sparen','Rücklage'].includes(account.type) ? 'Sparkonto' : ['Konto','Bargeld','Kreditkarte'].includes(account.type) ? 'Zahlungskonto' : 'Weitere';
export const incomeCategories = (state: {incCats?: string[]}): string[] => [...new Set([...INC, ...(state.incCats || [])])].filter(k => CATS[k]).sort(alpha);
export const expenseCategories = (state: {incCats?: string[]}): string[] => Object.keys(CATS).filter(k => !['Gehalt','Rückerstattung', ...(state.incCats || [])].includes(k)).sort(alpha);
