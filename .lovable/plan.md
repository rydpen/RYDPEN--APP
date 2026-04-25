## Add NVIDIA nemotron-ocr-v1 OCR pre-pass to Rydpen AI grading

Use NVIDIA's `nemotron-ocr-v1` to extract raw text from uploaded images **before** Gemini grades them. The OCR text is injected into the grading prompt alongside the original image, so Gemini gets both the pixel data (for layout, diagrams, marks) and a high-accuracy text transcript (for handwriting it might otherwise misread). This dramatically improves grading accuracy on messy handwritten work.

### How it works (flow)

```text
User uploads images (Grade.tsx)
        ↓
grade-assignment edge function
        ↓
For each PNG/JPEG → POST to NVIDIA Integrate API
        ↓ returns text_detections with bboxes + confidence
Concatenate detections (paragraph merge) → "OCR_TRANSCRIPT"
        ↓
Send to Gemini 2.5 Pro: [system prompt] + [image] + [OCR transcript hint]
        ↓
Existing structured grading result (unchanged)
```

### NVIDIA API details (from their docs)

- **Endpoint**: `https://integrate.api.nvidia.com/v1/infer` (hosted NIM, free trial credits, then paid)
- **Auth**: `Authorization: Bearer $NVIDIA_API_KEY`
- **Body**: `{ "input": [{ "type": "image_url", "url": "data:image/png;base64,..." }], "merge_levels": ["paragraph"] }`
- **Response**: array of `text_detections` with `text_prediction.text`, `confidence`, and bounding boxes
- **Supports**: PNG and JPEG only (PDFs will skip OCR pre-pass and rely on Gemini's built-in PDF handling, same as today)

### Required secret

User must add `**NVIDIA_API_KEY**` (obtained from [https://build.nvidia.com/nvidia/nemotron-ocr-v1](https://build.nvidia.com/nvidia/nemotron-ocr-v1) → "Get API Key"). I'll request it via `add_secret` before deploying. Until it's set, the grading function falls back gracefully to Gemini-only OCR (current behavior) — no breakage.

### Backend changes

`**supabase/functions/grade-assignment/index.ts**`

1. Add helper `runNemotronOcr(dataUri: string): Promise<string | null>`
  - Only runs for `image/png` and `image/jpeg` data URIs
  - 20s timeout, returns `null` on any error (rate limit, 5xx, timeout, missing key)
  - Concatenates `text_detections` ordered by bbox y-position, joined with newlines
  - Logs avg confidence for debugging
2. In the GRADING MODE block (after `fileToDataUri`, before the Gemini call):
  - For each image data URI, call `runNemotronOcr` in parallel (`Promise.allSettled`)
  - Build a labeled transcript block:
    ```
    ## High-accuracy OCR transcript (NVIDIA Nemotron OCR v1)
    ### Page 1
    <text>
    ### Page 2
    <text>
    Note: This transcript is provided as a hint. Cross-reference with the images for layout, diagrams, and any unclear sections.
    ```
  - Append to `textPrompt` only if at least one page returned text
  - Track and store `ocr_provider: "nemotron-ocr-v1"` and `ocr_confidence_avg` in `raw_response.ocr_meta` for transparency
3. Same OCR pre-pass for **demo grading mode** (single image branch) so the public hero demo also benefits.

### No frontend or DB changes

- `Grade.tsx`, `GradeSubmission.tsx`, the `assignments` table, and the `grading_results` table all stay exactly as-is.
- OCR metadata is stored inside the existing `raw_response` JSONB column — no migration needed.

### Failure handling


| Scenario                           | Behavior                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `NVIDIA_API_KEY` not set           | Skip OCR pre-pass, use Gemini-only (today's behavior). Log once.                           |
| NVIDIA returns 401/403             | Skip, log, continue with Gemini.                                                           |
| NVIDIA returns 429 / 5xx / timeout | Skip that image, continue with others.                                                     |
| OCR confidence < 0.4 average       | Still send transcript but tag it as "low confidence — verify against image" in the prompt. |
| PDF or non-image file              | Skip OCR (NVIDIA only supports PNG/JPEG); Gemini handles natively.                         |


### Files

**Edited:**

- `supabase/functions/grade-assignment/index.ts` — add Nemotron OCR helper + integrate into grading + demo grading paths.

**Secret to add (via `add_secret`):**

- `NVIDIA_API_KEY`

### Out of scope

- No UI badge showing "OCR'd by Nemotron" (can add later if you want).
- No switch to nemotron-ocr-v2 (newer, but v1 is what you asked for and is stable on the hosted API).
- No self-hosted NIM deployment — using NVIDIA's hosted endpoint.

api key is    ----- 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

## Pull and Run the NIM

**Bash**

**Copy**

```
$ docker login nvcr.io
Username: $oauthtoken
Password: <PASTE_API_KEY_HERE>

```

Pull and run the NVIDIA NIM with the command below. This will download the optimized model for your infrastructure.

**Bash**

**Copy**

```
export NGC_API_KEY=<PASTE_API_KEY_HERE>
export LOCAL_NIM_CACHE=~/.cache/nim
mkdir -p "$LOCAL_NIM_CACHE"
docker run -it --rm \
    --gpus all \
    --shm-size=16GB \
    -e NGC_API_KEY=$NGC_API_KEY \
    -v "$LOCAL_NIM_CACHE:/opt/nim/.cache" \
    -u $(id -u) \
    -p 8000:8000 \
    nvcr.io/nim/nvidia/nemotron-ocr-v1:latest

```

## Step 3Test the NIM

You can now make a local API call using this curl command:

**Bash**

**Copy**

```
HOSTNAME="localhost"
SERVICE_PORT=8000
curl -X "POST" \
  "http://${HOSTNAME}:${SERVICE_PORT}/v1/infer" \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
        "input": [
          {
            "type": "image_url",
            "url": "data:image/png;base64,<BASE64_ENCODED_IMAGE>"
          },
          {
            "type": "image_url",
            "url": "data:image/png;base64,<BASE64_ENCODED_IMAGE>"
```