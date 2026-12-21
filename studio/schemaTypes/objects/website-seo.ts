import {defineField, defineType} from 'sanity'

export const websiteSeo = defineType({
  name: 'websiteSeo',
  title: 'Search and social settings',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'SEO title', type: 'string', validation: (rule) => rule.max(120)}),
    defineField({name: 'description', title: 'Meta description', type: 'text', rows: 2, validation: (rule) => rule.max(300)}),
    defineField({name: 'canonical', title: 'Canonical override', type: 'url', validation: (rule) => rule.uri({scheme: ['https']})}),
    defineField({name: 'index', title: 'Allow search indexing', type: 'boolean', initialValue: true}),
    defineField({name: 'socialTitle', title: 'Open Graph title', type: 'string', validation: (rule) => rule.max(120)}),
    defineField({name: 'socialDescription', title: 'Open Graph description', type: 'text', rows: 2, validation: (rule) => rule.max(300)}),
    defineField({name: 'socialImage', title: 'Social sharing image', type: 'goldenDreamImage'}),
  ],
})
