# Launchpad narration credits

Each guide has a locally synthesised voice shared across that guide’s films. The released model settings for this edit are in `cast.json`. For exact playback of the review cut, use the film’s mastered WAV with its companion WebVTT and shot timeline under `work/audio/`. A new synthesis can produce slightly different timing. Keep the three newly generated files together.

## Cast

Kokoro identifies its four selected presets as British English. The locations for Piper speakers come from the VCTK source recordings. Kokoro speed and Piper length scale are engine-specific settings. [Kokoro voice catalogue](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) · [VCTK speaker metadata](https://raw.githubusercontent.com/tensorflow/datasets/master/tensorflow_datasets/testing/metadata/vctk/mic1/1.0.1/metadata.json)

| Module | Guide | Engine | Voice ID | Source voice location | Setting |
|---|---|---|---|---|---|
| 01 | Medical student | Kokoro | `bf_emma` | British English | speed 0.88 |
| 02 | Laboratory technician | Piper VCTK | `p236` | Manchester | length scale 1.20 |
| 03 | Laboratory manager | Piper VCTK | `p227` | Cumbria | length scale 1.14 |
| 04 | Bioinformatician | Kokoro | `bf_isabella` | British English | speed 0.91 |
| 05 | Clinical scientist | Piper VCTK | `p238` | Belfast | length scale 1.03 |
| 06 | Genetic counsellor | Piper VCTK | `p253` | Cardiff | length scale 1.43 |
| 07 | Clinical lecturer | Piper VCTK | `p256` | Birmingham | length scale 1.14 |
| 08 | Drug discovery scientist | Piper VCTK | `p234` | West Dumfries | length scale 1.24 |
| 09 | Biocurator | Piper VCTK | `p252` | Edinburgh | length scale 1.19 |
| 10 | Consultant clinical geneticist | Kokoro | `bm_george` | British English | speed 0.90 |
| 11 | PhD student | Kokoro | `bm_fable` | British English | speed 0.93 |
| 12 | Science communicator | Piper VCTK | `p259` | Nottingham | length scale 1.15 |

## Kokoro

Kokoro-82M v1.0 was trained by the Hexgrad project. The publisher releases the model weights under Apache License 2.0. These films use the quantised ONNX graph `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the `thewh1teagle/kokoro-onnx` model-files-v1.1 release. The original model card describes the training audio and cites Koniwa’s `tnc` recordings under CC BY 3.0 and the SIWIS recordings under CC BY 4.0. [Model and attribution](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX release and voice bank](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1) · [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)

## Piper and the source recordings

The eight Piper voices use the 19 November 2026 retraining of `en_GB-vctk-medium` from the Rhasspy Piper voice collection. Its upstream revision for this retraining is `42301ec547bc2939386cf0ae9f9050ca05b1d3af`. The version matters because earlier weights share the same filename and use a different base model. The two original model cards and the model checksums accompany this project in `licenses/`. [Pinned model and configuration](https://huggingface.co/rhasspy/piper-voices/tree/42301ec547bc2939386cf0ae9f9050ca05b1d3af/en/en_GB/vctk/medium) · [Piper licensing guidance](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md)

- **CSTR VCTK Corpus 0.92** by Junichi Yamagishi, Christophe Veaux and Kirsten MacDonald, Centre for Speech Technology Research, University of Edinburgh, 2019. The retraining used the corpus’s first-microphone recordings, resampled to 22,050 Hz. The recordings are licensed under CC BY 4.0. [Corpus record](https://doi.org/10.7488/ds/2645) · [Dataset licence](https://creativecommons.org/licenses/by/4.0/)
- **Hi-Fi Multi-Speaker English TTS Dataset** by Evelina Bakhturina, Vitaly Lavrukhin, Boris Ginsburg and Yang Zhang, NVIDIA Corporation, 2021. Piper trained the base model `en_US-hifi_tts_92-medium` on Cori Samuel’s LibriVox audiobook recordings, reader 92. The Hi-Fi TTS corpus is licensed under CC BY 4.0. [Dataset record](https://www.openslr.org/109/) · [Base model card](https://huggingface.co/rhasspy/piper-voices/blob/7e394cbe8861b97c4b4bccbae60f2ce57dcd916f/en/en_US/hifi_tts_92/medium/MODEL_CARD) · [Dataset licence](https://creativecommons.org/licenses/by/4.0/)

## Reuse

The production team supplied the scripts. For these cuts, the locally generated speech was fitted to the scenes and mastered to a target of −16 LUFS. The WAVs contain the spoken Launchpad scripts. The credits document the upstream model terms and recording licences. Cambridge’s review of the intended CC BY 4.0 film release, including voice reuse and treatment of the supplied marks, is pending. [Piper’s training-chain guidance](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) · [CC BY 4.0 terms and relevant rights](https://creativecommons.org/licenses/by/4.0/)
