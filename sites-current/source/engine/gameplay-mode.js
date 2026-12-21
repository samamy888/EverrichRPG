export const defaultGameplayMode='debug';
export const readGameplayMode=value=>value==='formal'?'formal':defaultGameplayMode;
export const gameplayModeLabel=value=>readGameplayMode(value)==='formal'?'正式模式':'Debug 模式';
