import { beforeEach, describe, expect, it, vi } from 'vitest';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock('./api', () => ({ default: { post } }));

import { analyzeResume } from './resumeService';

describe('resume analysis service', () => {
  beforeEach(() => {
    post.mockReset();
  });

  it('allows up to 60 seconds for the authenticated multipart analysis request', async () => {
    const file = new File(['resume contents'], 'resume.pdf', { type: 'application/pdf' });
    const responseData = { id: 'analysis-1' };
    post.mockResolvedValue({ data: responseData });

    await expect(analyzeResume(file, '  Backend Engineer  ')).resolves.toBe(responseData);

    expect(post).toHaveBeenCalledTimes(1);
    const [url, formData, config] = post.mock.calls[0];
    expect(url).toBe('/resume/analyze');
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('file')).toBe(file);
    expect(formData.get('targetRole')).toBe('Backend Engineer');
    expect(config).toEqual({
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60_000,
    });
  });
});
