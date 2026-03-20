import { Test, TestingModule } from '@nestjs/testing';
import { InfractoresNoRegistradosService } from './infractores-no-registrados.service';

describe('InfractoresNoRegistradosService', () => {
  let service: InfractoresNoRegistradosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InfractoresNoRegistradosService],
    }).compile();

    service = module.get<InfractoresNoRegistradosService>(InfractoresNoRegistradosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
