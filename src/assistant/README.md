# Assistant Module - Usage Guide

## Setup

1. Import the AssistantModule in your AppModule:

```typescript
import { AssistantModule } from './assistant/assistant.module';

@Module({
  imports: [
    // ... other imports
    AssistantModule, // or AssistantModule.forRoot({})
  ],
})
export class AppModule {}
```

## Using the @TrackActivity Decorator

### Basic Usage

```typescript
import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { TrackActivity } from './assistant/decorators/track-activity.decorator';

@Controller('products')
export class ProductsController {
  @Get(':id')
  @TrackActivity('product_view') // Tracks when users view a product
  async getProduct(@Param('id') id: string) {
    // Your existing code - no changes needed
    return this.productsService.findOne(id);
  }

  @Get()
  @TrackActivity('product_list') // Tracks when users list products
  async listProducts() {
    return this.productsService.findAll();
  }

  @Post()
  @TrackActivity('product_create', { includeBody: true }) // Includes request body in tracking
  async createProduct(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }
}
```

### Advanced Options

```typescript
@Delete(':id')
@TrackActivity('product_delete', {
  includeBody: false,   // Don't include request body
  includeQuery: true,   // Include query parameters (default: true)
  includeParams: true,  // Include route parameters (default: true)
})
async deleteProduct(@Param('id') id: string) {
  return this.productsService.remove(id);
}
```

## Features

✅ **Non-intrusive**: Doesn't affect your existing code logic
✅ **Asynchronous**: Tracking happens in the background (fire-and-forget)
✅ **Feature flag**: Controlled by `ASSISTANT_ENABLED` in .env
✅ **Automatic metadata**: Captures user ID, timestamp, duration, params, etc.
✅ **Error tracking**: Also tracks failed requests
✅ **Sensitive data protection**: Automatically redacts passwords, tokens, etc.

## Global Assistant Interceptor

The `AssistantInterceptor` automatically tracks **ALL requests** across your application when enabled.

### Features:

- ✅ Captures navigation patterns automatically
- ✅ No need to add decorators to every endpoint
- ✅ Respects excluded routes (health checks, metrics, static files)
- ✅ Zero performance impact (async processing)
- ✅ Works alongside `@TrackActivity()` decorator

### Excluded Routes:

The interceptor automatically skips:

- `/health`
- `/metrics`
- `/favicon.ico`
- `/api-docs`, `/swagger`
- Static files (`.css`, `.js`, `.png`, etc.)

### Enabling/Disabling:

Controlled by `ASSISTANT_ENABLED` in your `.env` file. The interceptor is registered in `main.ts`:

```typescript
if (assistantEnabled) {
  app.useGlobalInterceptors(new AssistantInterceptor(configService));
}
```

### Difference with @TrackActivity:

- **AssistantInterceptor**: Tracks ALL requests globally (navigation patterns)
- **@TrackActivity**: Tracks specific endpoints with custom metadata (detailed activity)

You can use both together for comprehensive tracking.

## Configuration

In your `.env` file:

```env
ASSISTANT_ENABLED=true  # Set to false to disable all tracking
```

## Activity Types

Use descriptive activity types for better analytics:

- `product_view`, `user_view`, `order_view` - Viewing individual items
- `product_list`, `user_list`, `order_list` - Listing items
- `product_create`, `user_create` - Creating items
- `product_update`, `user_update` - Updating items
- `product_delete`, `user_delete` - Deleting items
- `export_pdf`, `export_excel` - Exporting data
- `search_products`, `search_users` - Search operations
- `filter_by_status`, `filter_by_date` - Filter operations

## What Gets Tracked

By default, the interceptor captures:

- Activity type (from decorator)
- User ID (from request.user)
- Request path and method
- Request parameters (can be disabled)
- Query parameters (can be disabled)
- Request body (disabled by default)
- User agent and IP
- Request duration (in milliseconds)
- Timestamp
- Error information (if request fails)

## Notes

- The tracking is **completely optional** on each endpoint
- If `ASSISTANT_ENABLED=false`, the decorator does nothing
- Failed tracking doesn't affect your API responses
- Sensitive fields (password, token, etc.) are automatically redacted
