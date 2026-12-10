import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { makeStore } from '../src/store/store';
import { Field } from '../src/shared/components/ui';

test('a password field exposes an accessible visibility control and displays validation feedback', async () => {
  const { store } = makeStore();
  await render(
    <Provider store={store}>
      <Field label="Password" value="secret" secureTextEntry error="Use at least 8 characters." />
    </Provider>,
  );
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByLabelText('Show password'));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  expect(screen.getByText('Use at least 8 characters.')).toBeTruthy();
});
