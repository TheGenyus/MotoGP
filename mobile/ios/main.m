#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>

@interface GameController : UIViewController <WKNavigationDelegate>
@end

@implementation GameController
- (void)loadView {
    WKWebView *game = [[WKWebView alloc] initWithFrame:CGRectZero];
    self.view = game;
    game.navigationDelegate = self;
    game.opaque = NO;
    game.backgroundColor = [UIColor colorWithRed:0.067 green:0.059 blue:0.15 alpha:1];
    game.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    game.scrollView.bounces = NO;
    NSURL *file = [NSBundle.mainBundle URLForResource:@"index" withExtension:@"html"];
    [game loadFileURL:file allowingReadAccessToURL:file];
}

- (void)webView:(WKWebView *)webView
    decidePolicyForNavigationAction:(WKNavigationAction *)action
    decisionHandler:(void (^)(WKNavigationActionPolicy))handler {
    handler(action.request.URL.isFileURL ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}
@end

@interface GameScene : UIResponder <UIWindowSceneDelegate>
@property (nonatomic, strong) UIWindow *window;
@end

@implementation GameScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session
      options:(UISceneConnectionOptions *)options {
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.window.rootViewController = [[GameController alloc] init];
    [self.window makeKeyAndVisible];
}
@end

@interface GameDelegate : UIResponder <UIApplicationDelegate>
@end

@implementation GameDelegate
- (UISceneConfiguration *)application:(UIApplication *)application
    configurationForConnectingSceneSession:(UISceneSession *)session
    options:(UISceneConnectionOptions *)options {
    UISceneConfiguration *configuration =
        [[UISceneConfiguration alloc] initWithName:nil sessionRole:session.role];
    configuration.delegateClass = GameScene.class;
    return configuration;
}
@end

int main(int argc, char **argv) {
    @autoreleasepool {
        return UIApplicationMain(argc, argv, nil, NSStringFromClass(GameDelegate.class));
    }
}
