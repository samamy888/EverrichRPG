import {normalizeFriendUid} from './social-client.js';

const errors={
 sign_in_required:'請先回到遊戲大廳，使用 Google 帳號登入',
 invalid_uid:'請輸入有效的 12 碼 UID，不能加自己',uid_not_found:'找不到這個 UID，確認一下有沒有打錯',
 already_linked:'這位玩家已是好友，或已有待回覆的邀請',invite_limit:'邀請太多了，晚點再試',
 friend_limit:'好友與待處理的邀請已達上限',invite_not_found:'這份邀請已經處理過了，請重新整理',
 visit_not_allowed:'只有互加的好友才能訪島',invalid_session:'這個瀏覽器的 UID 登入已失效',
 storage_unavailable:'目前連不上好友服務，稍後重試',not_found:'找不到這個操作',
};
export const friendError=error=>errors[error?.code]??'目前連不上好友服務，稍後重試';
export function buildFriendsPanel(doc,{profile,groups,canVisit,actions,status}){
 const mk=(tag,cls,txt)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 const button=(label,fn)=>{
  const b=mk('button','friend-action',label);b.type='button';b.addEventListener('click',fn);return b;
 };
 const root=mk('section','starter-content friends-panel');
 root.setAttribute('aria-label','好友與訪島');
 const notify=value=>{notice.textContent=value;};
 const notice=mk('p','friends-status',status??'');notice.setAttribute('role','status');
 if(!profile){
  root.append(notice);
  if(actions.refresh&&status!=='正在載入 UID…'&&status)root.append(button('重新整理',actions.refresh));
  return root;
 }
 const uid=mk('code','friend-uid',profile.uid);
 uid.tabIndex=0;uid.setAttribute('aria-label','我的 UID：'+profile.uid);
 const head=mk('div','friends-uid-row');head.append(mk('strong',null,'我的 UID'),uid,button('複製 UID',async()=>{
  try{await doc.defaultView.navigator.clipboard.writeText(profile.uid);notify('已複製 UID');}
  catch{uid.focus();notify('可以手動選取 UID 複製');}
 }));
 const explainer=mk('p','friends-note','邀請會顯示你的遊戲暱稱；只有已互加的好友能看到你的島名和招呼。');
 const form=mk('form','friends-invite'),label=mk('label',null,'好友 UID'),input=mk('input','friend-uid-input');
 label.htmlFor='friendUidInput';input.id='friendUidInput';input.autocomplete='off';input.maxLength=20;input.placeholder='輸入對方的 12 碼 UID';
 const send=mk('button','friend-action','送出邀請');send.type='submit';
 form.append(label,input,send);form.addEventListener('submit',e=>{e.preventDefault();actions.invite(normalizeFriendUid(input.value));});
 root.append(head,explainer,form,notice,button('重新整理',actions.refresh));
 const rows=(label,list,kind)=>{
  const part=mk('section','friends-group');part.append(mk('h3',null,label));
  if(!list.length){part.append(mk('p','friends-note','目前沒有'));return part;}
  const ul=mk('ul','friends-list');
  for(const friend of list){
   const row=mk('li','friends-row'),who=mk('div','friends-person'),buttons=mk('div','friend-row-actions');
   who.append(mk('strong',null,friend.nickname),mk('small',null,friend.uid));row.append(who,buttons);
   if(kind==='friends'){
    const visit=button('去他家',()=>actions.visit(friend.uid));visit.disabled=!canVisit;buttons.append(visit);
    buttons.append(button('移除',()=>actions.remove(friend)));
   }else if(kind==='incoming')buttons.append(button('接受',()=>actions.respond(friend.uid,true)),button('婉拒',()=>actions.respond(friend.uid,false)));
   else buttons.append(button('取消邀請',()=>actions.remove(friend,true)));
   ul.append(row);
  }
  part.append(ul);return part;
 };
 if(!canVisit)root.append(mk('p','friends-note','回到自己的島上，就可以去好友家。'));
 root.append(rows('好友',groups.friends,'friends'),rows('收到的邀請',groups.incoming,'incoming'),rows('已送出的邀請',groups.outgoing,'outgoing'));
 return root;
}
