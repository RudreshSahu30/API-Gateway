import { registerAs } from '@nestjs/config';

export default registerAs('doc', () => ({
    name: 'API Gateway APIs Specification',
    description: 'Section for description',
    version: '1.0',
    prefix: '/docs',
    outputPath: './',
    jsonFilename: 'service-main.json',
    generateJson: true,
}));
