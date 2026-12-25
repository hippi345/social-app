import {beforeEach, describe, expect, it, jest} from '@jest/globals'

jest.mock('#/env', () => ({
  IS_WEB: true,
  IS_NATIVE: false,
}))

import {VIDEO_MAX_DURATION_MS, VIDEO_MAX_SIZE} from '#/lib/constants'
import {
  processImagePickerAssets,
  SelectedAssetError,
} from '#/lib/media/unifiedPickerAssets'

jest.mock('#/view/com/composer/videos/metadata', () => ({
  hasWebCodecs: jest.fn(() => false),
}))

jest.mock('#/view/com/composer/videos/isAnimatedGif', () => ({
  isAnimatedGif: jest.fn(() => ({isAnimated: false})),
}))

jest.mock('#/lib/media/util', () => ({
  extractDataUriMime: jest.fn(() => 'application/octet-stream'),
  blobToDataUri: jest.fn((file: Blob) =>
    Promise.resolve(`data:${file.type};base64,AAAA`),
  ),
}))

describe('processImagePickerAssets (web)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('surfaces FileTooBig for an oversized video using file metadata instead of a base64 read', async () => {
    const blobUri = 'blob:https://bsky.app/large-video'

    const {assets, errors} = await processImagePickerAssets(
      [
        {
          uri: blobUri,
          mimeType: 'video/quicktime',
          fileSize: VIDEO_MAX_SIZE + 1,
          duration: 60,
          width: 1716,
          height: 978,
        },
      ],
      {
        selectionCountRemaining: 4,
        allowedAssetTypes: undefined,
        videoMaxDurationMs: VIDEO_MAX_DURATION_MS,
      },
    )

    expect(errors.has(SelectedAssetError.FileTooBig)).toBe(true)
    expect(assets).toHaveLength(0)
  })

  it('keeps blob URLs for accepted web videos', async () => {
    const blobUri = 'blob:https://bsky.app/small-video'

    const {assets, errors} = await processImagePickerAssets(
      [
        {
          uri: blobUri,
          mimeType: 'video/mp4',
          fileSize: VIDEO_MAX_SIZE - 1,
          duration: 30,
          width: 1280,
          height: 720,
        },
      ],
      {
        selectionCountRemaining: 4,
        allowedAssetTypes: undefined,
        videoMaxDurationMs: VIDEO_MAX_DURATION_MS,
      },
    )

    expect(errors.size).toBe(0)
    expect(assets).toHaveLength(1)
    expect(assets[0]?.uri).toBe(blobUri)
  })
})
