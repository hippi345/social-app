import {
  launchImageLibraryAsync,
  UIImagePickerPreferredAssetRepresentationMode,
  VideoExportPreset,
} from 'expo-image-picker'
import {beforeEach, describe, expect, it, jest} from '@jest/globals'
import {i18n} from '@lingui/core'

import {
  openUnifiedPicker,
  safeLaunchImageLibrary,
} from '#/lib/media/picker.shared'
import {logger} from '#/logger'
import * as Toast from '#/components/Toast'

jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
  UIImagePickerPreferredAssetRepresentationMode: {Automatic: 'automatic'},
  VideoExportPreset: {Passthrough: 'passthrough'},
}))

jest.mock('#/components/Toast', () => ({
  show: jest.fn(),
}))

jest.mock('#/logger', () => ({
  logger: {error: jest.fn()},
}))

const launchImageLibraryAsyncMock =
  launchImageLibraryAsync as jest.MockedFunction<typeof launchImageLibraryAsync>
const toastShowMock = Toast.show as jest.MockedFunction<typeof Toast.show>

describe('openUnifiedPicker', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    launchImageLibraryAsyncMock.mockResolvedValue({
      canceled: true,
      assets: null,
    })
  })

  it('does not request base64 reads that can fail before file-size validation on web', async () => {
    await openUnifiedPicker({selectionCountRemaining: 4})

    expect(launchImageLibraryAsyncMock).toHaveBeenCalledWith(
      expect.objectContaining({
        base64: false,
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        preferredAssetRepresentationMode:
          UIImagePickerPreferredAssetRepresentationMode.Automatic,
        videoExportPreset: VideoExportPreset.Passthrough,
      }),
    )
  })
})

describe('safeLaunchImageLibrary', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    i18n.loadAndActivate({locale: 'en', messages: {}})
  })

  it('resolves as canceled when reading the selected media fails instead of rejecting', async () => {
    launchImageLibraryAsyncMock.mockRejectedValue(
      new Error(
        'Failed to read the selected media because the operation failed.',
      ),
    )

    await expect(
      safeLaunchImageLibrary({mediaTypes: ['images', 'videos']}),
    ).resolves.toEqual({canceled: true, assets: null})

    expect(toastShowMock).toHaveBeenCalledWith(
      expect.stringContaining('Couldn’t load the selected file'),
      {type: 'error'},
    )
    expect(logger.error).toHaveBeenCalled()
  })
})
