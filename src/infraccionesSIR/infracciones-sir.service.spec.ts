import { Test, TestingModule } from '@nestjs/testing';
import { InfraccionesSIRService } from './infracciones-sir.service';

describe('InfraccionesService', () => {
  let service: InfraccionesSIRService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InfraccionesSIRService],
    }).compile();

    service = module.get<InfraccionesSIRService>(InfraccionesSIRService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
