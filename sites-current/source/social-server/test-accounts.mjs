// Fixtures only: create signed-in session rows without contacting Google.
// Production cannot use this module; the Worker never includes it.
import {createHash,randomBytes} from 'node:crypto';
export const testGoogleClientId='test-client.apps.googleusercontent.com';
export const testSessionCookie=token=>'__Host-everrich_session='+token;
const digest=value=>createHash('sha256').update(value).digest('hex');
export function seedAccount(database,nickname='旅人',fields={}){
 const uid=Array.from(randomBytes(12),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b&31]).join('');
 const token=randomBytes(32).toString('hex'),legacy=randomBytes(32).toString('hex'),sub='test-'+uid;
 const profile={uid,nickname,islandName:fields.islandName??'初始之島',greeting:fields.greeting??''};
 database.prepare('INSERT INTO social_players(uid,credential_hash,nickname,island_name,greeting) VALUES (?,?,?,?,?)').run(uid,digest(legacy),nickname,profile.islandName,profile.greeting);
 database.prepare('INSERT INTO auth_accounts(google_sub,uid,created_at) VALUES (?,?,?)').run(sub,uid,Date.now());
 database.prepare('INSERT INTO auth_sessions(token_hash,google_sub,client_id,expires_at) VALUES (?,?,?,?)').run(digest(token),sub,testGoogleClientId,Date.now()+7*86400000);
 return {player:profile,token,legacy};
}
