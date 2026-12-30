export const MEMBER_RELATIONSHIPS=Object.freeze(["all","friends","following","not_connected"]);

export function normalizeMemberRelationship(value){
 const relationship=String(value||"all").trim().toLowerCase();
 return MEMBER_RELATIONSHIPS.includes(relationship)?relationship:null;
}

export function escapeMemberSearchTerm(value){
 return String(value??"").replace(/[\\%_]/g,"\\\\$&");
}
