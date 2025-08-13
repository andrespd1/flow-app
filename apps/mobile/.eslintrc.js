module.exports = {
  extends: ['expo'],
  rules: {
    // Prevent importing useTheme from React Navigation
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@react-navigation/native'],
            importNames: ['useTheme'],
            message: 'Use useTheme from @src/theme instead of @react-navigation/native'
          }
        ]
      }
    ]
  }
};