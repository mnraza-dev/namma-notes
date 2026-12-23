import type { NavigationProp, ParamListBase } from '@react-navigation/native';

export function goBackSafe(navigation?: NavigationProp<ParamListBase> | null) {
  if (navigation && navigation.canGoBack()) {
    navigation.goBack();
  }
}