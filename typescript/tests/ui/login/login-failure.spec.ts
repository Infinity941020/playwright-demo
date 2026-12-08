// ログインの異常系のテスト。
// 入力値の保持のテストを除き、ログインに失敗することのテストは、
// エラーの文言の全体と、Login画面のままであることを、この順に確認する。
// Login画面のままであることは押す前から成り立つため、先にエラーの文言で、押した結果を確認する。
// 入力値の保持のテストは、エラーの表示の後に、ユーザー名の入力値が残っていることを確認する
import { test } from '@playwright/test';
import { LoginFlow } from '../../../flows/LoginFlow';
import {
  expectLoginErrorMessage,
  expectOnLoginPage,
  expectUsernameRetained,
} from '../../../utils/uiAssertions/loginAssertions';
import { users } from '../../../data/users';
import { messages } from '../../../data/messages';

test.describe('ログインの異常系', () => {

  test('TC-LOGIN-002：ユーザー名を入力せずにログインすると、失敗すること', async ({ page }) => {

    const loginFlow = new LoginFlow(page);

    await loginFlow.login('', users.standard.password);

    await expectLoginErrorMessage(loginFlow, messages.login.usernameRequired);
    await expectOnLoginPage(loginFlow);
  });

  test('TC-LOGIN-003：パスワードを入力せずにログインすると、失敗すること', async ({ page }) => {

    const loginFlow = new LoginFlow(page);

    await loginFlow.login(users.standard.username, '');

    await expectLoginErrorMessage(loginFlow, messages.login.passwordRequired);
    await expectOnLoginPage(loginFlow);
  });

  test(
    'TC-LOGIN-004：ユーザー名・パスワードの両方が空だと、ユーザー名のエラーでログインに失敗すること',
    async ({ page }) => {

      const loginFlow = new LoginFlow(page);

      await loginFlow.login('', '');

      await expectLoginErrorMessage(loginFlow, messages.login.usernameRequired);
      await expectOnLoginPage(loginFlow);
    },
  );

  // ユーザー名だけ・パスワードだけが誤っている2つの組は、同じエラーの文言になるため、同じ方法で確認する
  const singleFieldWrongCases = [
    {
      id: 'TC-LOGIN-005',
      title: '存在しないユーザー名でログインすると、失敗すること',
      user: users.wrongUsernameOnly,
    },
    {
      id: 'TC-LOGIN-006',
      title: '正しいユーザー名で、パスワードだけが誤っていると、ログインに失敗すること',
      user: users.wrongPasswordOnly,
    },
  ];

  for (const testCase of singleFieldWrongCases) {

    test(`${testCase.id}：${testCase.title}`, async ({ page }) => {

      const loginFlow = new LoginFlow(page);

      await loginFlow.login(testCase.user.username, testCase.user.password);

      await expectLoginErrorMessage(loginFlow, messages.login.credentialsMismatch);
      await expectOnLoginPage(loginFlow);
    });
  }

  test('TC-LOGIN-007：ロックされたユーザーでは、ログインに失敗すること', async ({ page }) => {

    const loginFlow = new LoginFlow(page);

    await loginFlow.login(users.locked.username, users.locked.password);

    await expectLoginErrorMessage(loginFlow, messages.login.lockedOut);
    await expectOnLoginPage(loginFlow);
  });

  test('TC-LOGIN-008：ログイン失敗後、ユーザー名の入力値が保持されること', async ({ page }) => {

    const loginFlow = new LoginFlow(page);
    const username = users.standard.username;

    await loginFlow.login(username, '');

    // 入力欄の値はボタンを押す前から同じため、先にエラーの文言で、ログインに失敗したことを確認する
    await expectLoginErrorMessage(loginFlow, messages.login.passwordRequired);
    await expectUsernameRetained(loginFlow, username);
  });
});
