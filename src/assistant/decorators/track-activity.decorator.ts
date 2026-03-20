import { SetMetadata } from '@nestjs/common';
import { ASSISTANT_METADATA_KEY } from '../shared/assistant.constants';
import { TrackActivityOptions } from '../shared/assistant.interfaces';

/**
 * Decorator to track user activity in endpoints
 * @param activityType - Type of activity to track (e.g., 'product_view', 'user_create')
 * @param options - Additional options for tracking
 * 
 * @example
 * ```typescript
 * @Get(':id')
 * @TrackActivity('product_view')
 * async getProduct(@Param('id') id: string) {
 *   // Your existing code
 * }
 * 
 * @Post()
 * @TrackActivity('product_create', { includeBody: true })
 * async createProduct(@Body() dto: CreateProductDto) {
 *   // Your existing code
 * }
 * ```
 */
export const TrackActivity = (
  activityType: string,
  options?: Partial<TrackActivityOptions>,
): MethodDecorator => {
  const metadata: TrackActivityOptions = {
    activityType,
    includeBody: options?.includeBody ?? false,
    includeQuery: options?.includeQuery ?? true,
    includeParams: options?.includeParams ?? true,
  };
  
  return SetMetadata(ASSISTANT_METADATA_KEY, metadata);
};
