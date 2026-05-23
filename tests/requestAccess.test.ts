import request from 'supertest';
import { App } from '../src/infrastructure/webserver/app';
import { AccessRequestModel } from '../src/infrastructure/database/AccessRequestModel';

// Mock the entire Mongoose model to prevent actual DB operations during tests
jest.mock('../src/infrastructure/database/AccessRequestModel');

describe('POST /api/request-access - Integration Tests', () => {
  let expressApp: any;

  beforeAll(() => {
    // Instantiate Express app
    const appInstance = new App();
    expressApp = appInstance.app;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully submit an access request (201)', async () => {
    const payload = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Acme',
      reason: 'Interested in early access',
    };

    // Mock findOne to return null (no duplicate)
    (AccessRequestModel.findOne as jest.Mock).mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    // Mock save method on instance to return mocked doc
    const mockSave = jest.fn().mockResolvedValue({
      _id: 'mock-uuid-12345',
      name: payload.name,
      email: payload.email,
      company: payload.company,
      reason: payload.reason,
      createdAt: new Date(),
    });

    // Mock construction of model
    (AccessRequestModel as unknown as jest.Mock).mockImplementation(() => ({
      save: mockSave,
    }));

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      success: true,
      message: 'Request access submitted successfully.',
    });
    expect(AccessRequestModel.findOne).toHaveBeenCalledWith({ email: 'john@example.com' });
    expect(mockSave).toHaveBeenCalled();
  });

  it('should prevent duplicate submissions by email (409)', async () => {
    const payload = {
      name: 'John Doe',
      email: 'john@example.com',
    };

    // Mock findOne to return existing doc (simulate email exists)
    (AccessRequestModel.findOne as jest.Mock).mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: 'existing-id',
        name: 'Existing User',
        email: 'john@example.com',
      }),
    });

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      success: false,
      message: 'Access request already submitted.',
    });
    expect(AccessRequestModel.findOne).toHaveBeenCalledWith({ email: 'john@example.com' });
  });

  it('should reject payload if required name field is missing (400)', async () => {
    const payload = {
      email: 'john@example.com',
    };

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed.');
    expect(response.body.errors).toContainEqual(
      expect.objectContaining({
        field: 'name',
        message: 'Name is required.',
      })
    );
  });

  it('should reject payload if name is empty whitespace (400)', async () => {
    const payload = {
      name: '   ',
      email: 'john@example.com',
    };

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toContainEqual(
      expect.objectContaining({
        field: 'name',
        message: 'Name cannot be empty.',
      })
    );
  });

  it('should reject payload if email is invalid format (400)', async () => {
    const payload = {
      name: 'John Doe',
      email: 'invalid-email-format',
    };

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toContainEqual(
      expect.objectContaining({
        field: 'email',
        message: 'Please provide a valid email address.',
      })
    );
  });

  it('should reject payload with unrecognized fields (400)', async () => {
    const payload = {
      name: 'John Doe',
      email: 'john@example.com',
      role: 'administrator', // unrecognized
    };

    const response = await request(expressApp)
      .post('/api/request-access')
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed.');
    expect(response.body.errors[0].message).toContain('Unrecognized fields');
  });

  it('should return 400 for empty or missing body payload', async () => {
    const response = await request(expressApp)
      .post('/api/request-access')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: 'Invalid payload: Request body is empty or missing.',
    });
  });

  it('should handle invalid JSON payloads gracefully (400)', async () => {
    const response = await request(expressApp)
      .post('/api/request-access')
      .set('Content-Type', 'application/json')
      .send('{"name": "John", "email": "john@example.com",}'); // trailing comma makes it invalid JSON

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: 'Invalid JSON payload in request body.',
    });
  });
});
