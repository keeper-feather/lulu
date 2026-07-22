#import <AppKit/AppKit.h>
#import <QuartzCore/QuartzCore.h>

static NSString *const DefaultMessage = @"vip等级提升，请到pets升级";

@interface BubbleTailView : NSView
@end

@implementation BubbleTailView
- (void)drawRect:(NSRect)dirtyRect {
    [super drawRect:dirtyRect];
    NSBezierPath *path = [NSBezierPath bezierPath];
    [path moveToPoint:NSMakePoint(NSMaxX(self.bounds), NSMaxY(self.bounds))];
    [path lineToPoint:NSMakePoint(NSMinX(self.bounds), NSMinY(self.bounds) + 2)];
    [path lineToPoint:NSMakePoint(NSMaxX(self.bounds), NSMinY(self.bounds) + 8)];
    [path closePath];
    [[NSColor colorWithCalibratedWhite:1.0 alpha:0.96] setFill];
    [path fill];
}
@end

@interface AlertDelegate : NSObject <NSApplicationDelegate>
@property(nonatomic, copy) NSString *imagePath;
@property(nonatomic, copy) NSString *message;
@property(nonatomic, strong) NSPanel *panel;
- (instancetype)initWithImagePath:(NSString *)imagePath message:(NSString *)message;
@end

@implementation AlertDelegate
- (instancetype)initWithImagePath:(NSString *)imagePath message:(NSString *)message {
    self = [super init];
    if (self) {
        _imagePath = [imagePath copy];
        _message = [message copy];
    }
    return self;
}

- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    NSImage *image = [[NSImage alloc] initWithContentsOfFile:self.imagePath];
    NSScreen *screen = NSScreen.mainScreen;
    if (!image || !screen) {
        [NSApp terminate:nil];
        return;
    }

    NSSize panelSize = NSMakeSize(430, 176);
    NSRect visible = screen.visibleFrame;
    NSPoint origin = NSMakePoint(NSMaxX(visible) - panelSize.width - 28, NSMinY(visible) + 42);
    NSPanel *panel = [[NSPanel alloc]
        initWithContentRect:NSMakeRect(origin.x, origin.y, panelSize.width, panelSize.height)
                  styleMask:(NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel)
                    backing:NSBackingStoreBuffered
                      defer:NO];
    panel.opaque = NO;
    panel.backgroundColor = NSColor.clearColor;
    panel.hasShadow = NO;
    panel.level = NSStatusWindowLevel;
    panel.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces |
                               NSWindowCollectionBehaviorFullScreenAuxiliary |
                               NSWindowCollectionBehaviorTransient;
    panel.hidesOnDeactivate = NO;
    panel.ignoresMouseEvents = YES;
    panel.movable = NO;
    panel.alphaValue = 0;

    NSView *root = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, panelSize.width, panelSize.height)];
    root.wantsLayer = YES;

    NSImageView *imageView = [[NSImageView alloc] initWithFrame:NSMakeRect(8, 3, 158, 158)];
    imageView.image = image;
    imageView.imageScaling = NSImageScaleProportionallyUpOrDown;
    imageView.animates = NO;
    [root addSubview:imageView];

    NSView *bubble = [[NSView alloc] initWithFrame:NSMakeRect(166, 80, 252, 72)];
    bubble.wantsLayer = YES;
    bubble.layer.backgroundColor = [NSColor colorWithCalibratedWhite:1.0 alpha:0.96].CGColor;
    bubble.layer.cornerRadius = 22;
    bubble.layer.borderWidth = 2;
    bubble.layer.borderColor = [NSColor colorWithCalibratedRed:0.36 green:0.65 blue:1.0 alpha:0.82].CGColor;
    bubble.layer.shadowColor = NSColor.blackColor.CGColor;
    bubble.layer.shadowOpacity = 0.18;
    bubble.layer.shadowRadius = 7;
    bubble.layer.shadowOffset = CGSizeMake(0, -2);
    [root addSubview:bubble];

    BubbleTailView *tail = [[BubbleTailView alloc] initWithFrame:NSMakeRect(151, 88, 25, 30)];
    [root addSubview:tail];

    NSTextField *label = [NSTextField labelWithString:self.message];
    label.frame = NSMakeRect(14, 19, 224, 34);
    label.alignment = NSTextAlignmentCenter;
    label.textColor = [NSColor colorWithCalibratedRed:0.12 green:0.20 blue:0.34 alpha:1.0];
    label.font = [NSFont systemFontOfSize:17 weight:NSFontWeightSemibold];
    label.lineBreakMode = NSLineBreakByWordWrapping;
    label.maximumNumberOfLines = 2;
    [bubble addSubview:label];

    panel.contentView = root;
    [panel orderFrontRegardless];
    self.panel = panel;

    [NSAnimationContext runAnimationGroup:^(NSAnimationContext *context) {
        context.duration = 0.24;
        panel.animator.alphaValue = 1;
    } completionHandler:nil];

    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(7.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        [NSAnimationContext runAnimationGroup:^(NSAnimationContext *context) {
            context.duration = 0.5;
            panel.animator.alphaValue = 0;
        } completionHandler:^{
            [panel orderOut:nil];
            [NSApp terminate:nil];
        }];
    });
}
@end

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        NSString *imagePath = nil;
        NSString *message = DefaultMessage;
        NSArray<NSString *> *arguments = NSProcessInfo.processInfo.arguments;
        for (NSUInteger index = 1; index < arguments.count; index++) {
            NSString *argument = arguments[index];
            if ([argument isEqualToString:@"--image"] && index + 1 < arguments.count) {
                imagePath = arguments[++index];
            } else if ([argument isEqualToString:@"--message"] && index + 1 < arguments.count) {
                message = arguments[++index];
            }
        }
        if (!imagePath) {
            fprintf(stderr, "usage: vip-lulu-alert --image /absolute/path.png [--message text]\n");
            return 2;
        }

        NSApplication *application = NSApplication.sharedApplication;
        [application setActivationPolicy:NSApplicationActivationPolicyAccessory];
        AlertDelegate *delegate = [[AlertDelegate alloc] initWithImagePath:imagePath message:message];
        application.delegate = delegate;
        [application run];
    }
    return 0;
}
