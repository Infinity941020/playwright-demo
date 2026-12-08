// ログインに使うユーザー名とパスワード。
// ユーザー名とパスワードの項目名の表記は、
// スネークケース形式からキャメルケース形式に変換する。
// 例：wrong_username_only → wrongUsernameOnly
import sharedUsers from '../../shared/data/users.json' with { type: 'json' };

type User = {
  readonly username: string;
  readonly password: string;
};

export const users: {
  readonly standard: User;
  readonly locked: User;
  readonly wrongUsernameOnly: User;
  readonly wrongPasswordOnly: User;
} = {

  // ログインに成功するユーザー
  standard: sharedUsers.standard,

  // ロックされていて、ログインできないユーザー
  locked: sharedUsers.locked,

  // ユーザー名だけが誤っている組（存在しないユーザー名と、正しいパスワード）
  wrongUsernameOnly: sharedUsers.wrong_username_only,

  // パスワードだけが誤っている組（正しいユーザー名と、誤ったパスワード）
  wrongPasswordOnly: sharedUsers.wrong_password_only,
};
