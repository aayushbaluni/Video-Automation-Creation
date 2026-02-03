import React from 'react';
import Link from 'next/link';
import { Lightbulb, Mic, Image as ImageIcon, Sparkles } from '@/components/ui/icons';

export default function BestPracticesPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Lightbulb className="w-10 h-10 text-primary" />
          <h1 className="text-4xl font-bold font-display tracking-tight">Best Practices</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Learn how to create high-quality, engaging videos with optimal prompts, voice selection, and asset choices.
        </p>
      </div>

      {/* Prompt Engineering */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-primary" />
          <h2 className="text-2xl font-bold font-display">Prompt Engineering for Topics</h2>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Writing Effective Topics</h3>
            <p className="text-muted-foreground mb-4">
              Your topic is the foundation of your video. A well-crafted topic leads to better scripts, visuals, and overall engagement.
            </p>
            
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3 text-green-600 dark:text-green-400">✓ Good Topics</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Specific & Interesting:</strong> &ldquo;5 mind-blowing facts about black holes that will change how you see space&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Action-Oriented:</strong> &ldquo;How AI is revolutionizing healthcare in 2026&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Curiosity-Driven:</strong> &ldquo;Why India has over 30 regional cuisines (and what makes each unique)&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Trending & Relevant:</strong> &ldquo;The future of electric vehicles: What Tesla doesn&rsquo;t want you to know&rdquo;</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3 text-red-600 dark:text-red-400">✗ Avoid These</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Too Generic:</strong> &ldquo;Technology facts&rdquo; or &ldquo;Food information&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Too Vague:</strong> &ldquo;Interesting things&rdquo; or &ldquo;Stuff you should know&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">Overly Complex:</strong> &ldquo;A comprehensive analysis of the multifaceted implications of quantum computing&rdquo;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span><strong className="text-foreground">No Hook:</strong> &ldquo;Information about space&rdquo; (boring, no intrigue)</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Topic Structure Best Practices</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">1. Start with a Hook</h4>
                  <p className="text-muted-foreground text-sm">
                    Include a surprising fact, question, or statement that grabs attention immediately.
                  </p>
                  <div className="mt-2 p-3 bg-background rounded border border-border/50">
                    <code className="text-sm">&ldquo;Did you know that honey never spoils? Here&rsquo;s why...&rdquo;</code>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">2. Be Specific About the Subject</h4>
                  <p className="text-muted-foreground text-sm">
                    Specificity helps the AI generate more accurate visuals and scripts.
                  </p>
                  <div className="mt-2 p-3 bg-background rounded border border-border/50">
                    <code className="text-sm">&ldquo;Ancient Egyptian mummification techniques&rdquo; vs &ldquo;Egypt facts&rdquo;</code>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3. Include Context When Helpful</h4>
                  <p className="text-muted-foreground text-sm">
                    Adding context helps generate more relevant content, but keep it concise.
                  </p>
                  <div className="mt-2 p-3 bg-background rounded border border-border/50">
                    <code className="text-sm">&ldquo;How AI is changing healthcare in 2026&rdquo; (includes timeframe and domain)</code>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">4. Keep It Under 100 Characters</h4>
                  <p className="text-muted-foreground text-sm">
                    Shorter topics are easier for the AI to process and generate focused content.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Topic Examples by Category</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="font-semibold mb-2">Science & Technology</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• &ldquo;How quantum computers work (explained simply)&rdquo;</li>
                  <li>• &ldquo;5 AI breakthroughs that happened in 2026&rdquo;</li>
                  <li>• &ldquo;Why black holes are scarier than you think&rdquo;</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="font-semibold mb-2">Food & Culture</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• &ldquo;Indian street food you&rsquo;ve never heard of&rdquo;</li>
                  <li>• &ldquo;Why Japanese food is so healthy (the science)&rdquo;</li>
                  <li>• &ldquo;Ancient cooking techniques still used today&rdquo;</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="font-semibold mb-2">History & Facts</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• &ldquo;Ancient Egyptian secrets archaeologists just discovered&rdquo;</li>
                  <li>• &ldquo;World War 2 facts that will shock you&rdquo;</li>
                  <li>• &ldquo;How the Roman Empire actually fell&rdquo;</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="font-semibold mb-2">Lifestyle & Tips</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• &ldquo;Productivity hacks that actually work (backed by science)&rdquo;</li>
                  <li>• &ldquo;Why morning routines change everything&rdquo;</li>
                  <li>• &ldquo;Money habits of millionaires (you can copy)&rdquo;</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Selection */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Mic className="w-8 h-8 text-primary" />
          <h2 className="text-2xl font-bold font-display">Choosing the Right Voice</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Voice Types Overview</h3>
            <p className="text-muted-foreground mb-4">
              Our system uses Google Cloud Text-to-Speech with Neural2 voices for the most natural-sounding speech. 
              Each voice has unique characteristics suited for different content types.
            </p>

            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">Neural2 Voices (Recommended)</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  The latest generation of voices with improved naturalness and expressiveness.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-J</div>
                    <div className="text-xs text-muted-foreground">Male, enthusiastic, energetic - Great for exciting content</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-D</div>
                    <div className="text-xs text-muted-foreground">Male, conversational, friendly - Perfect for casual topics</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-F</div>
                    <div className="text-xs text-muted-foreground">Female, conversational, warm - Ideal for lifestyle content</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-A</div>
                    <div className="text-xs text-muted-foreground">Male, professional, authoritative - Best for educational content</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-C</div>
                    <div className="text-xs text-muted-foreground">Female, warm, empathetic - Great for personal stories</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Neural2-H</div>
                    <div className="text-xs text-muted-foreground">Female, friendly, approachable - Perfect for tutorials</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">Journey Voices (Storytelling)</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Optimized for narrative content and storytelling.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Journey-D</div>
                    <div className="text-xs text-muted-foreground">Male narrator - Perfect for documentaries and stories</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Journey-F</div>
                    <div className="text-xs text-muted-foreground">Female narrator - Great for narrative content</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">Studio Voices (Professional)</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  High-quality voices for professional and commercial content.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Studio-M</div>
                    <div className="text-xs text-muted-foreground">Male studio voice - Professional presentations</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="font-semibold text-sm mb-1">en-US-Studio-O</div>
                    <div className="text-xs text-muted-foreground">Female studio voice - Commercial content</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Voice Selection Guide</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">For Educational Content</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Use authoritative, clear voices that command attention.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-A</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Studio-M</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">For Entertainment & Viral Content</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Choose energetic, enthusiastic voices that match the excitement.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-J</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-D</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">For Lifestyle & Personal Content</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Warm, friendly voices that feel relatable and authentic.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-F</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-C</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Neural2-H</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">For Storytelling & Narratives</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Use Journey voices designed specifically for narrative content.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Journey-D</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs">en-US-Journey-F</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Voice Customization</h3>
            <div className="rounded-lg border border-border bg-muted/30 p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Speaking Rate</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Control how fast the voice speaks. Default is 0.95 (slightly slower for natural pacing).
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• <strong>0.75-0.9:</strong> Slower, more deliberate (good for complex topics)</li>
                    <li>• <strong>0.9-1.0:</strong> Normal pace (default, natural)</li>
                    <li>• <strong>1.0-1.2:</strong> Faster, energetic (good for quick facts)</li>
                    <li>• <strong>1.2+:</strong> Very fast (use sparingly, can sound rushed)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Pitch</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Adjust the pitch of the voice. Default is -1 (slightly lower for warmth).
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• <strong>-4 to -2:</strong> Lower pitch (more authoritative, mature)</li>
                    <li>• <strong>-2 to 0:</strong> Normal pitch (default)</li>
                    <li>• <strong>0 to +2:</strong> Higher pitch (more energetic, youthful)</li>
                    <li>• <strong>+2 to +4:</strong> Very high pitch (use sparingly)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Selection */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <ImageIcon className="w-8 h-8 text-primary" />
          <h2 className="text-2xl font-bold font-display">Optimizing Asset Selection</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold font-display mb-3">How Asset Selection Works</h3>
            <p className="text-muted-foreground mb-4">
              Our system uses a relevance-first approach to select the best visuals for your content. 
              It intelligently chooses between AI-generated images and stock videos based on what best matches your script.
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">AI Images (Pollinations.ai)</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Used for specific, unique concepts that require custom visuals. Generated instantly and free.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Specific concepts (e.g., &ldquo;Indian chef cooking biryani&rdquo;)</li>
                    <li>• Abstract or futuristic visuals</li>
                    <li>• When stock footage isn&rsquo;t available</li>
                    <li>• Custom compositions matching exact narration</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Stock Videos (Pexels)</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Used for real-world footage that matches your content. High-quality, professional clips.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Real-world scenes (e.g., &ldquo;indian street food&rdquo;)</li>
                    <li>• Natural environments and locations</li>
                    <li>• People and activities</li>
                    <li>• When relevant footage exists</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Best Practices for Better Assets</h3>
            
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">1. Write Specific Topics</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The more specific your topic, the better the AI can generate relevant visuals.
                </p>
                <div className="space-y-2">
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="text-xs text-red-600 dark:text-red-400 mb-1">✗ Too Generic</div>
                    <code className="text-sm">&ldquo;Technology facts&rdquo;</code>
                    <div className="text-xs text-muted-foreground mt-2">Result: Generic tech stock footage</div>
                  </div>
                  <div className="p-3 bg-background rounded border border-border/50">
                    <div className="text-xs text-green-600 dark:text-green-400 mb-1">✓ Specific</div>
                    <code className="text-sm">&ldquo;How AI is revolutionizing healthcare in 2026&rdquo;</code>
                    <div className="text-xs text-muted-foreground mt-2">Result: Relevant hospital/AI visuals</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">2. Trust the Relevance-First System</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Our system prioritizes content relevance over filling time. It will:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 ml-4">
                  <li>• Use AI images when they match better than generic stock</li>
                  <li>• Skip irrelevant stock footage even if it&rsquo;s available</li>
                  <li>• Alternate between AI and stock for visual variety</li>
                  <li>• Never use random clips just to fill time</li>
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">3. Use Image Racing (Optional)</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Enable image racing to get the fastest AI image from multiple providers. 
                  This ensures you get visuals quickly even if one provider is slow.
                </p>
                <div className="p-3 bg-background rounded border border-border/50 mt-3">
                  <code className="text-sm">{"{ \"imageRacing\": true }"}</code>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">4. Enable Image Caching</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Cache frequently used images to speed up generation and reduce costs. 
                  Images are cached for 30 days by default.
                </p>
                <div className="p-3 bg-background rounded border border-border/50 mt-3">
                  <code className="text-sm">{"{ \"imageCache\": true }"}</code>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Understanding Visual Tags</h3>
            <p className="text-muted-foreground mb-4">
              The AI automatically generates visual descriptions from your topic. Understanding how these work helps you write better topics.
            </p>

            <div className="rounded-lg border border-border bg-muted/30 p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Visual Description Format</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Each scene gets a detailed visual description that includes:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Subject (what&rsquo;s in the image)</li>
                    <li>• Setting (where it takes place)</li>
                    <li>• Lighting (mood and atmosphere)</li>
                    <li>• Style (photorealistic, cinematic, etc.)</li>
                  </ul>
                </div>

                <div className="p-4 bg-background rounded border border-border/50">
                  <div className="text-xs font-semibold mb-2">Example Visual Description:</div>
                  <code className="text-sm block text-muted-foreground">
                    &ldquo;Close-up of colorful Indian thali with dal, rice, naan, and curries, steam rising, warm restaurant lighting, photorealistic&rdquo;
                  </code>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Pexels Query Format</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    For stock videos, the system generates 2-3 word search queries:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• Specific nouns (e.g., &ldquo;indian cuisine&rdquo;, &ldquo;taj mahal&rdquo;)</li>
                    <li>• Action-oriented (e.g., &ldquo;cooking spices&rdquo;, &ldquo;space rocket launch&rdquo;)</li>
                    <li>• Location-based (e.g., &ldquo;street food india&rdquo;, &ldquo;hospital surgery&rdquo;)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold font-display mb-3">Asset Selection Examples</h3>
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">Example 1: Food Content</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <strong className="text-foreground">Topic:</strong> &ldquo;Indian street food you&rsquo;ve never heard of&rdquo;
                  </div>
                  <div>
                    <strong className="text-foreground">Visuals Generated:</strong>
                    <ul className="ml-4 mt-1 text-muted-foreground space-y-1">
                      <li>• AI Image: &ldquo;Indian chef preparing pani puri, colorful spices, street vendor setup&rdquo;</li>
                      <li>• Stock Video: Pexels search for &ldquo;indian street food&rdquo;</li>
                      <li>• AI Image: &ldquo;Close-up of golgappa with mint chutney, vibrant colors&rdquo;</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/30 p-6">
                <h4 className="font-semibold mb-3">Example 2: Technology Content</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <strong className="text-foreground">Topic:</strong> &ldquo;How AI is changing healthcare&rdquo;
                  </div>
                  <div>
                    <strong className="text-foreground">Visuals Generated:</strong>
                    <ul className="ml-4 mt-1 text-muted-foreground space-y-1">
                      <li>• Stock Video: Pexels search for &ldquo;hospital technology&rdquo;</li>
                      <li>• AI Image: &ldquo;AI analyzing medical scans, futuristic hospital interface&rdquo;</li>
                      <li>• Stock Video: Pexels search for &ldquo;doctor using tablet&rdquo;</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tips Summary */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Quick Reference</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/30 p-6">
            <h3 className="font-semibold mb-3">Prompt Engineering</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Be specific and interesting</li>
              <li>✓ Include a hook</li>
              <li>✓ Keep under 100 chars</li>
              <li>✓ Avoid generic terms</li>
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-6">
            <h3 className="font-semibold mb-3">Voice Selection</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Neural2-J for energy</li>
              <li>✓ Neural2-A for authority</li>
              <li>✓ Journey for stories</li>
              <li>✓ Adjust rate & pitch</li>
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-6">
            <h3 className="font-semibold mb-3">Asset Selection</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Trust relevance-first</li>
              <li>✓ Enable image racing</li>
              <li>✓ Use image caching</li>
              <li>✓ Write specific topics</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <h2 className="text-2xl font-bold font-display">Next Steps</h2>
        <div className="grid gap-4">
          <Link href="/docs/api/video" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Video Generation API</h4>
              <p className="text-sm text-muted-foreground">Learn how to use these best practices in your API calls</p>
            </div>
          </Link>
          <Link href="/docs/guides/frontend" className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div>
              <h4 className="font-semibold font-display mb-1">Frontend Integration</h4>
              <p className="text-sm text-muted-foreground">See code examples for implementing these practices</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
